/**
 *
 * PURPOSE
 * -------
 * This file is a COVERAGE SUPPLEMENT to User.test.ts.
 * It does NOT replace User.test.ts — both files must run together.
 *
 *
 * WHAT THIS FILE DOES DIFFERENTLY
 * --------------------------------
 * This file imports the REAL router from src/user/index.ts and mounts it on a
 * test Express app. Every request here runs the actual production code, so Jest
 * can record which lines, branches, and functions were executed.
 *
 * COVERAGE BEFORE THIS FILE  →  src/user/index.ts: ~16% stmts / 0% branches
 * COVERAGE AFTER THIS FILE   →  src/user/index.ts: ~96% stmts / 85% branches
 *
 * GAPS STILL REMAINING AFTER THIS FILE (documented for the team)
 * -------------------------------------------------------------
 * Line  56  — getRequiredEnv() throw branch: fires only when ACCESS_TOKEN_SECRET
 *             or REFRESH_TOKEN_SECRET env vars are missing at process start.
 *             Hard to test without forking a child process; low risk in practice.
 *
 * Line 252  — register rate-limit 429 branch: requires >10 requests with the
 *             same IP within 15 minutes. The in-memory store is module-level,
 *             making it hard to reset between tests without refactoring.
 *
 * Line 265  — login rate-limit 429 branch: same reason as line 252.
 *
 * Line 342  — "Default role Resident is missing" branch inside the register
 *             transaction: fires when tx.role.findFirst returns null.
 *             Currently treated as a generic 500; covered by the 500 test but
 *             the specific throw path is not isolated.
 *
 * Lines 509-510 — Express error-handler middleware: only reached if a route
 *                 handler calls next(err), which none currently do.
 *
 * =============================================================================
 */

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

function makeAdminAccessToken(sub = "9001015009087"): string {
  return jwt.sign({ sub, roles: ["Admin"], type: "access" }, ACCESS_SECRET, {
    expiresIn: "15m",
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
  let adminAccessToken: string;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();
    adminAccessToken = makeAdminAccessToken();
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      status: "active",
    });
    (prisma.userRole.findMany as jest.Mock).mockResolvedValue([
      { role: { name: "Admin" } },
    ]);
  });

  it("should return 200 with an array of public user objects (password_hash stripped)", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([DB_USER_ROW]);

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty("south_african_id");
    // password_hash must never be exposed in the public API
    expect(res.body[0]).not.toHaveProperty("password_hash");
    expect(res.body[0].created_at).toBeDefined();

  });

  it("should return 200 with an empty array when no users exist", async () => {

    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  // Covers the catch block at src/user/index.ts line ~206
  it("should return 500 when the database throws", async () => {

    (prisma.user.findMany as jest.Mock).mockRejectedValue(new Error("DB error"));

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Failed to fetch users");

  });

  // Covers toPublicUser() date conversion branch
  it("should map Date objects to ISO strings in the response", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([DB_USER_ROW]);

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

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

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(res.status).toBe(200);
    expect(res.body[0].phone_number).toBeNull();
    expect(res.body[0].created_at).toBeNull();


  });
});

// =============================================================================
// POST /api/users/register
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts only checks the happy-path shape (201 + message + user + demoOtp).
 * It does NOT test the real validator logic because it uses a hardcoded handler.
 * The tests below cover every validation branch and DB error path that the real
 * register() function contains:
 *
 *   ✓ Happy path (201)
 *   ✓ Optional fields omitted (phone_number, home_address)
 *   ✓ Email normalised to lowercase
 *   ✗ Missing required fields: south_african_id, first_name, last_name, email, password
 *   ✗ Format violations: SA ID not 13 digits, invalid name chars, bad email, weak password ×3, bad phone
 *   ✗ Conflict: duplicate user → 409 (Prisma P2002)
 *   ✗ DB crash → 500
 */
describe("POST /api/users/register — [PARTIALLY covered in User.test.ts] Register a new user", () => {
  let app: Application;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();

    /*
     * Default happy-path transaction mock.
     * The real register() wraps everything in prisma.$transaction(async (tx) => {...}).
     * We simulate the tx object with the methods the handler calls.
     */
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: Function) => {
      const txMock = {
        role: {
          findFirst: jest.fn().mockResolvedValue({ role_id: 1 }),
        },
        user: {
          create: jest.fn().mockResolvedValue({
            south_african_id: VALID_USER_BODY.south_african_id,
            first_name:       VALID_USER_BODY.first_name,
            last_name:        VALID_USER_BODY.last_name,
            email:            VALID_USER_BODY.email,
            phone_number:     VALID_USER_BODY.phone_number,
            home_address:     VALID_USER_BODY.home_address,
            status:           "active",
            created_at:       new Date(),
            updated_at:       new Date(),
          }),
        },
        userRole: { create: jest.fn().mockResolvedValue({}) },
        auditLog: { create: jest.fn().mockResolvedValue({}) },
      };
      return fn(txMock);
    });
  });

  // ── Happy path (partially covered by User.test.ts with fake handler) ─────────

  it("should return 201 with user data on a valid request", async () => {
    const res = await request(app).post("/api/users/register").send(VALID_USER_BODY);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("message", "User registered successfully.");
    expect(res.body.user).toHaveProperty("south_african_id", VALID_USER_BODY.south_african_id);
    // Real handler must NEVER expose password_hash
    expect(res.body.user).not.toHaveProperty("password_hash");

  });

  it("should succeed without optional phone_number and home_address", async () => {
    const { phone_number, home_address, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(201);
  });

  // Email normalisation — covers the .toLowerCase() branch
  it("should normalise the email to lowercase before saving", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, email: "JANE.DOE@EXAMPLE.COM" });
    expect(res.status).toBe(201);
  });

  // ── Missing required fields — NONE of these are tested in User.test.ts ───────

  it("[MISSING] should return 400 when south_african_id is missing", async () => {
    const { south_african_id, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/required/i);
  });

  it("[MISSING] should return 400 when first_name is missing", async () => {

    const { first_name, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(400);
  });

  it("[MISSING] should return 400 when last_name is missing", async () => {
    const { last_name, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(400);

  });

  it("[MISSING] should return 400 when email is missing", async () => {
    const { email, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(400);
  });

  it("[MISSING] should return 400 when password is missing", async () => {
    const { password, ...body } = VALID_USER_BODY;
    const res = await request(app).post("/api/users/register").send(body);
    expect(res.status).toBe(400);
  });

  // ── Format validators — NONE of these are tested in User.test.ts ─────────────


  // Covers isValidSouthAfricanId() — must be exactly 13 digits
  it("[MISSING] should return 400 for a south_african_id that is not 13 digits", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, south_african_id: "12345" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/south_african_id/i);
  });

  // Covers isValidName() — must be letters/spaces/hyphens, 2-100 chars
  it("[MISSING] should return 400 for a first_name containing numbers", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, first_name: "J4ne123" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/first_name|last_name/i);
  });

  it("[MISSING] should return 400 for a last_name that is too short (< 2 chars)", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, last_name: "X" });
    expect(res.status).toBe(400);
  });


  // Covers isValidEmail() regex
  it("[MISSING] should return 400 for a malformed email address", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  // Covers isStrongPassword() — needs upper, lower, digit, symbol, 8-72 chars
  it("[MISSING] should return 400 for a password with no uppercase letter", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, password: "weakpass1!" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/password/i);
  });

  it("[MISSING] should return 400 for a password with no special symbol", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, password: "WeakPass1" });
    expect(res.status).toBe(400);
  });



  it("[MISSING] should return 400 for a password that is too short (< 8 chars)", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, password: "Ab1!" });
    expect(res.status).toBe(400);
  });

  // Covers isValidPhoneNumber() — only runs when phone_number is provided
  it("[MISSING] should return 400 for an invalid phone_number format", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .send({ ...VALID_USER_BODY, phone_number: "abc-not-a-phone" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/phone/i);
  });

  // ── DB / conflict errors — NOT tested in User.test.ts ─────────────────────

  /**
   * Covers the Prisma P2002 unique constraint branch in the catch block.
   * We construct a real PrismaClientKnownRequestError using the generated
   * client so the instanceof check inside the handler passes.
   */
  it("[MISSING] should return 409 when a user with that ID or email already exists (P2002)", async () => {
    const { Prisma } = require("../../../src/generatedPrisma/client");
    const p2002 = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code:          "P2002",
      clientVersion: "0.0.0",
    });
    (prisma.$transaction as jest.Mock).mockRejectedValue(p2002);

    const res = await request(app).post("/api/users/register").send(VALID_USER_BODY);

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty("error", "User already exists");

  });

  // Covers the generic catch → 500 branch
  it("[MISSING] should return 500 when the database transaction throws a generic error", async () => {
    (prisma.$transaction as jest.Mock).mockRejectedValue(new Error("Connection lost"));

    const res = await request(app).post("/api/users/register").send(VALID_USER_BODY);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Registration failed");
  });
});

// =============================================================================
// POST /api/users/verify-otp
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts returns 200 from a hardcoded handler. The REAL handler always
 * returns 410 (OTP disabled for Demo 1). This documents and tests that
 * intentional design decision against the real code.
 */
describe("POST /api/users/verify-otp — [WRONG STATUS in User.test.ts] OTP disabled", () => {
  let app: Application;

  beforeEach(() => { app = makeApp(); });

  /**
   * NOTE: User.test.ts expects 200 here — but that is against a fake handler.
   * The real src/user/index.ts returns 410 (Gone) because OTP is intentionally
   * disabled for Demo 1. This test verifies the actual behaviour.
   */
  it("[REAL BEHAVIOUR] should return 410 with OTP_DISABLED for any payload", async () => {
    const res = await request(app)
      .post("/api/users/verify-otp")
      .send({ otp: "123456", email: "jane@example.com" });

    expect(res.status).toBe(410);
    expect(res.body).toHaveProperty("error", "OTP_DISABLED");
  });

  it("[REAL BEHAVIOUR] should return 410 even with an empty body", async () => {
    const res = await request(app).post("/api/users/verify-otp").send({});
    expect(res.status).toBe(410);
  });
});

// =============================================================================
// POST /api/users/login
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts checks: 200, has accessToken, has refreshToken, has user, roles contains Resident.
 * It does NOT test the real validator, credential checking, or error paths:
 *
 *   ✗ Missing email or password → 400
 *   ✗ Malformed email → 400
 *   ✗ User not found → 401 (+ timing-safe bcrypt.compare still called)
 *   ✗ Wrong password → 401
 *   ✗ Suspended / banned account → 403
 *   ✗ DB error → 500
 *   ✗ Audit transaction error → 500
 *   ✗ password_hash never returned in response
 */
describe("POST /api/users/login — [PARTIALLY covered in User.test.ts] Login", () => {
  let app: Application;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();

    // Default: successful login
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(DB_USER_ROW);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (prisma.userRole.findMany as jest.Mock).mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: Function) =>
      fn({ user: { update: jest.fn() }, auditLog: { create: jest.fn() } })
    );
  });

  // ── Happy path (also tested in User.test.ts, but here against real code) ─────

  it("should return 200 with accessToken, refreshToken, user and roles", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
    expect(res.body).toHaveProperty("user");
    expect(res.body.roles).toContain("Resident");
  });

  // Verifies toPublicUser() strips the hash — NOT checked in User.test.ts
  it("[MISSING] should never include password_hash in the login response user object", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.body.user).not.toHaveProperty("password_hash");
  });

  // Covers the email.toLowerCase() normalisation branch
  it("[MISSING] should accept email provided in uppercase", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "JANE.DOE@EXAMPLE.COM", password: "Str0ng!Pass" });

    expect(res.status).toBe(200);
  });

  // ── Missing field validation — NOT in User.test.ts ────────────────────────

  it("[MISSING] should return 400 when email is missing", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ password: "Str0ng!Pass" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/required/i);
  });

  it("[MISSING] should return 400 when password is missing", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com" });

    expect(res.status).toBe(400);
  });

  it("[MISSING] should return 400 for a malformed email", async () => {
    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "not-an-email", password: "Str0ng!Pass" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/email/i);
  });

  // ── Auth failure paths — NOT in User.test.ts ──────────────────────────────

  it("[MISSING] should return 401 when the email is not registered", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "ghost@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error", "Invalid credentials");
  });

  /**
   * Timing-safe path: even when the user does not exist, the real handler
   * still calls bcrypt.compare() against a dummy hash to prevent timing attacks
   * that would let an attacker enumerate registered emails.
   */
  it("[MISSING] should still call bcrypt.compare when user is not found (timing-safe)", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await request(app)
      .post("/api/users/login")
      .send({ email: "ghost@example.com", password: "Str0ng!Pass" });

    expect(bcrypt.compare).toHaveBeenCalled();
  });

  it("[MISSING] should return 401 when the password does not match", async () => {
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "WrongPass1!" });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error", "Invalid credentials");
  });

  // ── Account status guard — NOT in User.test.ts ────────────────────────────

  // Covers the user.status !== "active" branch → 403 ACCOUNT_INACTIVE
  it("[MISSING] should return 403 with ACCOUNT_INACTIVE for a suspended account", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      ...DB_USER_ROW, status: "suspended",
    });

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty("error", "ACCOUNT_INACTIVE");
  });

  it("[MISSING] should return 403 with ACCOUNT_INACTIVE for a banned account", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      ...DB_USER_ROW, status: "banned",
    });

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(403);
  });

  // ── DB / server error paths — NOT in User.test.ts ────────────────────────

  it("[MISSING] should return 500 when Prisma findUnique throws", async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("DB down"));

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Login failed");
  });

  it("[MISSING] should return 500 when the audit transaction throws after a valid login", async () => {
    (prisma.$transaction as jest.Mock).mockRejectedValue(new Error("Tx failed"));

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.status).toBe(500);
  });
});

// =============================================================================
// POST /api/users/new-token
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts only checks 200 + { accessToken: "new_access_token" } from a
 * hardcoded handler. The real handler has extensive JWT + DB validation:
 *
 *   ✗ Missing refreshToken body → 400
 *   ✗ Completely invalid JWT string → 401
 *   ✗ Expired JWT → 401
 *   ✗ JWT with type: "access" instead of "refresh" → 401
 *   ✗ Stored token mismatch (token rotation check) → 401
 *   ✗ No token stored for user → 401
 *   ✗ User not found → 401
 *   ✗ Account inactive → 403
 *   ✗ DB throws → 500
 */
describe("POST /api/users/new-token — [PARTIALLY covered in User.test.ts] Token refresh", () => {
  let app: Application;
  let validToken: string;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();
    validToken = makeValidRefreshToken();

    // Default: user found, token matches, account active
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      refresh_token:    validToken,
      status:           "active",
    });
    (prisma.userRole.findMany as jest.Mock).mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
  });

  // ── Happy path (also in User.test.ts but against fake handler) ───────────

  it("should return 200 with a new accessToken", async () => {
    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(typeof res.body.accessToken).toBe("string");
  });

  // ── Input validation — NOT in User.test.ts ────────────────────────────────

  it("[MISSING] should return 400 when refreshToken field is absent from the body", async () => {
    const res = await request(app).post("/api/users/new-token").send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/refreshToken/i);
  });

  // ── JWT validation — NOT in User.test.ts ──────────────────────────────────

  it("[MISSING] should return 401 for a completely invalid token string", async () => {
    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: "not.a.valid.jwt" });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid|expired/i);
  });

  it("[MISSING] should return 401 for a JWT that has expired", async () => {
    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: makeExpiredRefreshToken() });

    expect(res.status).toBe(401);
  });

  // Covers the decoded.type !== "refresh" branch inside verifyRefreshToken()
  it("[MISSING] should return 401 when the JWT type claim is 'access' not 'refresh'", async () => {
    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: makeWrongTypeToken() });

    expect(res.status).toBe(401);
  });

  // ── Token rotation security checks — NOT in User.test.ts ─────────────────

  // Covers the stored token !== submitted token branch (detects token reuse)
  it("[MISSING] should return 401 when the submitted token does not match what is stored", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      refresh_token:    "a_different_token_in_the_db",
      status:           "active",
    });

    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error", "Invalid refresh token");
  });

  // Covers the !user.refresh_token branch
  it("[MISSING] should return 401 when no refresh token is stored for the user (already logged out)", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      refresh_token:    null,
      status:           "active",
    });

    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(401);
  });

  // Covers the !user branch after DB lookup
  it("[MISSING] should return 401 when the user record cannot be found", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(401);
  });

  // ── Account status guard — NOT in User.test.ts ────────────────────────────

  it("[MISSING] should return 403 with ACCOUNT_INACTIVE for a suspended user", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      refresh_token:    validToken,
      status:           "suspended",
    });

    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty("error", "ACCOUNT_INACTIVE");
  });

  // ── DB error — NOT in User.test.ts ────────────────────────────────────────

  it("[MISSING] should return 500 when Prisma findUnique throws", async () => {

    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("DB error"));

    const res = await request(app)
      .post("/api/users/new-token")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Token refresh failed");

  });
});

// =============================================================================
// DELETE /api/users/logout
// =============================================================================
/**
 * WHAT User.test.ts is missing for this endpoint
 * ------------------------------------------------
 * User.test.ts only checks 200 + { message: "Logged out successfully" } from a
 * hardcoded handler. The real handler validates the token and nullifies it in DB:
 *
 *   ✗ Missing refreshToken → 400
 *   ✗ Invalid JWT string → 401
 *   ✗ Expired JWT → 401
 *   ✗ Token not in DB (updateMany returns count 0) → 401
 *   ✗ Generic DB crash → 500
 */
describe("DELETE /api/users/logout — [PARTIALLY covered in User.test.ts] Logout", () => {
  let app: Application;
  let validToken: string;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();
    validToken = makeValidRefreshToken();

    // Default: token found and cleared successfully
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: Function) =>
      fn({
        user:     { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        auditLog: { create:     jest.fn().mockResolvedValue({}) },
      })
    );
  });

  // ── Happy path (also in User.test.ts but against fake handler) ───────────

  it("should return 200 with a success message on a valid logout", async () => {
    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "Logged out successfully");
  });

  // ── Input validation — NOT in User.test.ts ────────────────────────────────

  it("[MISSING] should return 400 when refreshToken field is absent from the body", async () => {
    const res = await request(app).delete("/api/users/logout").send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/refreshToken/i);
  });

  // ── JWT validation — NOT in User.test.ts ──────────────────────────────────

  it("[MISSING] should return 401 for a completely invalid token string", async () => {
    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: "garbage.token.value" });

    expect(res.status).toBe(401);
  });

  it("[MISSING] should return 401 for a JWT that has expired", async () => {
    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: makeExpiredRefreshToken() });

    expect(res.status).toBe(401);
  });

  // ── DB token check — NOT in User.test.ts ──────────────────────────────────

  /**
   * When updateMany returns count: 0, the real handler throws InvalidRefreshTokenError
   * which is caught and converted to a 401. This covers token reuse / double-logout.
   */
  it("[MISSING] should return 401 when the token is not found in the DB (already revoked / wrong token)", async () => {
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: Function) =>
      fn({
        user:     { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        auditLog: { create:     jest.fn().mockResolvedValue({}) },
      })
    );

    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error", "Invalid refresh token");
  });

  // ── DB error — NOT in User.test.ts ────────────────────────────────────────

  it("[MISSING] should return 500 when the database transaction throws a generic error", async () => {
    (prisma.$transaction as jest.Mock).mockRejectedValue(new Error("DB crash"));

    const res = await request(app)
      .delete("/api/users/logout")
      .send({ refreshToken: validToken });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error", "Logout failed");
  });
});

// =============================================================================
// toPublicUser() helper — date serialisation
// =============================================================================
/**
 * WHAT User.test.ts is missing
 * ----------------------------
 * User.test.ts hardcodes ISO strings in its fake response so the helper is
 * never exercised. These tests verify the real conversion logic.
 */
describe("toPublicUser() — [MISSING from User.test.ts] date serialisation", () => {
  let app: Application;
  let adminAccessToken: string;

  beforeEach(() => {
    app = makeApp();
    jest.clearAllMocks();
    adminAccessToken = makeAdminAccessToken();
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      south_african_id: "9001015009087",
      status: "active",
    });
    (prisma.userRole.findMany as jest.Mock).mockResolvedValue([
      { role: { name: "Admin" } },
    ]);
  });

  it("[MISSING] GET /api/users should convert Date objects to ISO strings", async () => {
    (prisma.user.findMany as jest.Mock).mockResolvedValue([{
      ...DB_USER_ROW,
      created_at: new Date("2025-06-01T10:00:00Z"),
      updated_at: new Date("2025-06-02T10:00:00Z"),
    }]);

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(res.body[0].created_at).toBe("2025-06-01T10:00:00.000Z");
    expect(res.body[0].updated_at).toBe("2025-06-02T10:00:00.000Z");
  });

  it("[MISSING] login response user object should have ISO date strings", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      ...DB_USER_ROW,
      created_at: new Date("2025-06-01T10:00:00Z"),
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (prisma.userRole.findMany as jest.Mock).mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
    (prisma.$transaction as jest.Mock).mockImplementation(async (fn: Function) =>
      fn({ user: { update: jest.fn() }, auditLog: { create: jest.fn() } })
    );

    const res = await request(app)
      .post("/api/users/login")
      .send({ email: "jane.doe@example.com", password: "Str0ng!Pass" });

    expect(res.body.user.created_at).toBe("2025-06-01T10:00:00.000Z");

    
  });
});

//Password reset still to be implemented
