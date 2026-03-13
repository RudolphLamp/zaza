import request from "supertest";
import express, { Application } from "express";
import jwt from "jsonwebtoken";

/**
 * WHY WE MOCK PRISMA
 * ------------------
 * src/user/index.ts imports prisma from "../prisma", which connects to a real
 * PostgreSQL database. We replace every Prisma method with jest.fn() so tests:
 *   1. Run without a database
 *   2. Are fully deterministic (we control what the DB "returns")
 *   3. Can simulate error conditions (DB down, constraint violations, etc.)
 *
 * The mock path "../../../src/prisma" is relative to THIS test file's location:
 *   tests/integration/user/  →  ../  →  tests/integration/
 *                             →  ../../  →  tests/
 *                             →  ../../../  →  project root
 *                             →  ../../../src/prisma  →  src/prisma.ts ✓
 */
jest.mock("../../../src/prisma", () => ({
  prisma: {
    user: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    userRole: { findMany: jest.fn(), create: jest.fn() },
    role:     { findFirst: jest.fn() },
    auditLog: { create: jest.fn() },
    $transaction: jest.fn(),
  },
}));

/**
 * WHY WE MOCK BCRYPT
 * ------------------
 * bcrypt.hash() and bcrypt.compare() are intentionally slow (cost factor 12).
 * Mocking them keeps the test suite fast while still letting us control whether
 * a password check succeeds or fails for each individual test.
 */
jest.mock("bcrypt", () => ({
  hash:    jest.fn().mockResolvedValue("hashed_password"),
  compare: jest.fn(),
}));

import { prisma } from "../../../src/prisma";
import bcrypt from "bcrypt";


import userRouter from "../../../src/user/index";


/** Secret values injected into process.env before tests run. */
const ACCESS_SECRET  = "test_access_secret";
const REFRESH_SECRET = "test_refresh_secret";

beforeAll(() => {
  process.env.ACCESS_TOKEN_SECRET  = ACCESS_SECRET;
  process.env.REFRESH_TOKEN_SECRET = REFRESH_SECRET;
});

/**
 * Each describe block gets a fresh app instance so middleware state (e.g. the
 * in-memory rate-limit store) doesn't bleed between suites.
 */
function makeApp(): Application {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRouter);
  return app;
}

// ── JWT helper functions ──────────────────────────────────────────────────────

/** Valid refresh token — signed with the test secret, type: "refresh". */
function makeValidRefreshToken(sub = "9001015009087"): string {
  return jwt.sign({ sub, roles: ["Resident"], type: "refresh" }, REFRESH_SECRET, {
    expiresIn: "7d",
  });
}

/** Token that is already expired — used to test the 401 expired-token branch. */
function makeExpiredRefreshToken(sub = "9001015009087"): string {
  return jwt.sign({ sub, roles: ["Resident"], type: "refresh" }, REFRESH_SECRET, {
    expiresIn: -1, // negative TTL = already expired at signing time
  });
}


/**
 * Token with type: "access" instead of "refresh".
 * Tests the branch inside verifyRefreshToken() that checks decoded.type.
 */
function makeWrongTypeToken(sub = "9001015009087"): string {
  return jwt.sign({ sub, roles: ["Resident"], type: "access" }, REFRESH_SECRET, {
    expiresIn: "7d",
  });
}

// ── Reusable data ─────────────────────────────────────────────────────────────

/** A complete valid registration payload — passes all input validators. */
const VALID_USER_BODY = {
  south_african_id: "9001015009087",
  first_name:       "Jane",
  last_name:        "Doe",
  email:            "jane.doe@example.com",
  password:         "Str0ng!Pass",
  phone_number:     "+27821234567",
  home_address:     "1 Main Street, Cape Town",
};

/** Simulates a full database row returned by Prisma (includes password_hash). */
const DB_USER_ROW = {
  south_african_id: "9001015009087",
  password_hash:    "hashed_password",
  first_name:       "Jane",
  last_name:        "Doe",
  email:            "jane.doe@example.com",
  phone_number:     "+27821234567",
  home_address:     "1 Main Street, Cape Town",
  status:           "active",
  created_at:       new Date("2024-01-01T00:00:00Z"),
  updated_at:       new Date("2024-01-01T00:00:00Z"),
};



// =============================================================================
// GET /api/users
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts has NO test for GET /api/users at all.
 * The tests below cover:
 *   ✓ Happy path — returns array of users with password_hash stripped
 *   ✓ Empty database — returns []
 *   ✓ Database throws — returns 500
 *   ✓ Date serialisation — Date objects are converted to ISO strings
 *   ✓ Optional fields — null phone/address/status/dates pass through as null
 */
describe("GET /api/users — [MISSING from User.test.ts] Fetch all users", () => {
  let app: Application;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();
  });

  it("should return 200 with an array of public user objects (password_hash stripped)", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([DB_USER_ROW]);

    const res = await request(app).get("/api/users");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty("south_african_id");
    // password_hash must never be exposed in the public API
    expect(res.body[0]).not.toHaveProperty("password_hash");
    expect(res.body[0].created_at).toBeDefined();
  });

  it("should return 200 with an empty array when no users exist", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app).get("/api/users");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  // Covers the catch block at src/user/index.ts line ~206
  it("should return 500 when the database throws", async () => {
    (prisma.user.findMany as jest.Mock).mockRejectedValue(new Error("DB error"));

    const res = await request(app).get("/api/users");

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Failed to fetch users");
  });

  // Covers toPublicUser() date conversion branch
  it("should map Date objects to ISO strings in the response", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([DB_USER_ROW]);

    const res = await request(app).get("/api/users");

    expect(typeof res.body[0].created_at).toBe("string");
    expect(res.body[0].created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  // Covers the null-coalescing branches inside toPublicUser()
  it("should return null for optional fields when they are absent in the DB row", async () => {
    const minimalRow = {
      ...DB_USER_ROW,
      phone_number: null,
      home_address: null,
      status:       null,
      created_at:   null,
      updated_at:   null,
    };
    (prisma.user.findMany as jest.Mock).mockResolvedValue([minimalRow]);

    const res = await request(app).get("/api/users");

    expect(res.status).toBe(200);
    expect(res.body[0].phone_number).toBeNull();
    expect(res.body[0].created_at).toBeNull();
  });
});
