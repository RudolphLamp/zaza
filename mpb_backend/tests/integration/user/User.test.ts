/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import express = require("express");
import request = require("supertest");

type RegisterUserRecord = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  home_address: string;
  status: string;
  created_at: Date;
  updated_at: Date;
};

const mockPrisma = {
  user: {
    findMany: jest.fn() as any,
  },
  role: {
    findFirst: jest.fn() as any,
  },
  userRole: {
    findMany: jest.fn() as any,
  },
  $transaction: jest.fn() as any,
};

class MockPrismaClientKnownRequestError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
    this.name = "PrismaClientKnownRequestError";
  }
}

jest.mock("bcrypt", () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

jest.mock("../../../src/prisma", () => ({
  prisma: mockPrisma,
}));

jest.mock("../../../src/generatedPrisma/client", () => ({
  Prisma: {
    PrismaClientKnownRequestError: MockPrismaClientKnownRequestError,
  },
}));

const bcrypt = require("bcrypt").default as {
  hash: jest.Mock;
  compare: jest.Mock;
};
const userRouter = require("../../../src/user").default;

describe("User register route", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRouter);

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockReset();
    mockPrisma.role.findFirst.mockReset();
    mockPrisma.user.findMany.mockReset();
    mockPrisma.userRole.findMany.mockReset();
    (bcrypt.hash as any).mockResolvedValue("hashed-password");
  });

  it("returns 201 with persisted public profile fields on successful registration", async () => {
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        role: {
          findFirst: (jest.fn() as any).mockResolvedValue({ role_id: 7 }),
        },
        user: {
          create: (jest.fn() as any).mockResolvedValue({
            south_african_id: "9001015001081",
            first_name: "Atidaishe",
            last_name: "Mupanemunda",
            email: "mups@example.com",
            phone_number: "0821234567",
            home_address: "123 Silver Lakes, Pretoria",
            status: "active",
            created_at: new Date("2026-03-15T17:37:30.558Z"),
            updated_at: new Date("2026-03-15T17:37:30.558Z"),
          } satisfies RegisterUserRecord),
        },
        userRole: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
        auditLog: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
      };

      return callback(tx);
    });

    const res = await request(app).post("/api/users/register").send({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "MUPS@example.com",
      password: "StrongP@ss1",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
    });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      message: "User registered successfully.",
      user: {
        south_african_id: "9001015001081",
        first_name: "Atidaishe",
        last_name: "Mupanemunda",
        email: "mups@example.com",
        phone_number: "0821234567",
        home_address: "123 Silver Lakes, Pretoria",
        status: "active",
        created_at: "2026-03-15T17:37:30.558Z",
        updated_at: "2026-03-15T17:37:30.558Z",
      },
    });
    expect(bcrypt.hash).toHaveBeenCalledWith("StrongP@ss1", 12);
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/users/register").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error:
        "south_african_id, first_name, last_name, email and password are required",
    });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid profile field formats", async () => {
    const res = await request(app).post("/api/users/register").send({
      south_african_id: "not-valid",
      first_name: "A",
      last_name: "Mupanemunda",
      email: "not-an-email",
      password: "weak",
      phone_number: "bad-number",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid south_african_id format" });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("returns 409 when Prisma reports a duplicate user", async () => {
    const duplicateError = new MockPrismaClientKnownRequestError(
      "duplicate",
      "P2002"
    );

    (mockPrisma.$transaction as any).mockRejectedValue(duplicateError);

    const res = await request(app).post("/api/users/register").send({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "User already exists" });
  });

  it("returns 500 when the default Resident role is missing", async () => {
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        role: {
          findFirst: (jest.fn() as any).mockResolvedValue(null),
        },
        user: {
          create: jest.fn() as any,
        },
        userRole: {
          create: jest.fn() as any,
        },
        auditLog: {
          create: jest.fn() as any,
        },
      };

      return callback(tx);
    });

    const res = await request(app).post("/api/users/register").send({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Registration failed" });
  });
});
