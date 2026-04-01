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

type LoginUserRecord = RegisterUserRecord & {
  password_hash: string;
};

const mockPrisma = {
  user: {
    findMany: jest.fn() as any,
    findUnique: jest.fn() as any,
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
  }),
  { virtual: true }
);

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
    process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
    process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
    process.env.ENABLE_RECAPTCHA = "false";
    delete process.env.RECAPTCHA_SECRET_KEY;
    mockPrisma.$transaction.mockReset();
    mockPrisma.role.findFirst.mockReset();
    mockPrisma.user.findMany.mockReset();
    mockPrisma.user.findUnique.mockReset();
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

  it("returns 200 with tokens, roles, and public profile fields on successful login", async () => {
    const loginUser: LoginUserRecord = {
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
      status: "active",
      created_at: new Date("2026-03-15T17:37:30.558Z"),
      updated_at: new Date("2026-03-15T17:37:30.558Z"),
      password_hash: "stored-password-hash",
    };

    mockPrisma.user.findUnique = (jest.fn() as any).mockResolvedValue(loginUser);
    mockPrisma.userRole.findMany = (jest.fn() as any).mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
    (bcrypt.compare as any)
      .mockResolvedValueOnce(true);
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        user: {
          update: (jest.fn() as any).mockResolvedValue({}),
        },
        auditLog: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
      };

      return callback(tx);
    });

    const res = await request(app).post("/api/users/login").send({
      email: "MUPS@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
    expect(res.body.roles).toEqual(["Resident"]);
    expect(res.body.user).toEqual({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
      status: "active",
      created_at: "2026-03-15T17:37:30.558Z",
      updated_at: "2026-03-15T17:37:30.558Z",
    });
    expect(bcrypt.compare).toHaveBeenCalledWith(
      "StrongP@ss1",
      "stored-password-hash"
    );
  });

  it("returns 400 when login input is incomplete", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "email and password are required" });
  });

  it("returns 400 for invalid login email format", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "not-an-email",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid email format" });
  });

  it("returns 401 when the user does not exist", async () => {
    mockPrisma.user.findUnique = (jest.fn() as any).mockResolvedValue(null);
    (bcrypt.compare as any).mockResolvedValueOnce(false);

    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Invalid credentials" });
  });

  it("returns 401 when the password is incorrect", async () => {
    mockPrisma.user.findUnique = (jest.fn() as any).mockResolvedValue({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
      status: "active",
      created_at: new Date("2026-03-15T17:37:30.558Z"),
      updated_at: new Date("2026-03-15T17:37:30.558Z"),
      password_hash: "stored-password-hash",
    } satisfies LoginUserRecord);
    (bcrypt.compare as any).mockResolvedValueOnce(false);

    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "WrongP@ss1",
    });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Invalid credentials" });
  });

  it("returns 403 when the account is inactive", async () => {
    mockPrisma.user.findUnique = (jest.fn() as any).mockResolvedValue({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
      status: "inactive",
      created_at: new Date("2026-03-15T17:37:30.558Z"),
      updated_at: new Date("2026-03-15T17:37:30.558Z"),
      password_hash: "stored-password-hash",
    } satisfies LoginUserRecord);
    (bcrypt.compare as any).mockResolvedValueOnce(true);

    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
    });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "ACCOUNT_INACTIVE" });
  });

  it("returns 400 when reCAPTCHA is enabled and token is missing", async () => {
    process.env.ENABLE_RECAPTCHA = "true";
    process.env.RECAPTCHA_SECRET_KEY = "server-secret";
    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
    });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Security verification incomplete." });
  });

  it("returns 401 when reCAPTCHA verification fails", async () => {
    process.env.ENABLE_RECAPTCHA = "true";
    process.env.RECAPTCHA_SECRET_KEY = "server-secret";
    const fetchSpy = jest.spyOn(globalThis, "fetch" as any).mockResolvedValue({
      json: async () => ({ success: false }),
    } as any);
    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
      recaptchaToken: "invalid-token",
    });
    expect(fetchSpy).toHaveBeenCalled();
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: "reCAPTCHA verification failed. Please try again.",
    });
    fetchSpy.mockRestore();
  });

  it("returns 200 when credentials are valid and reCAPTCHA verification succeeds", async () => {
    process.env.ENABLE_RECAPTCHA = "true";
    process.env.RECAPTCHA_SECRET_KEY = "server-secret";
    const fetchSpy = jest.spyOn(globalThis, "fetch" as any).mockResolvedValue({
      json: async () => ({ success: true }),
    } as any);
    mockPrisma.user.findUnique = (jest.fn() as any).mockResolvedValue({
      south_african_id: "9001015001081",
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
      status: "active",
      created_at: new Date("2026-03-15T17:37:30.558Z"),
      updated_at: new Date("2026-03-15T17:37:30.558Z"),
      password_hash: "stored-password-hash",
    } satisfies LoginUserRecord);
    mockPrisma.userRole.findMany = (jest.fn() as any).mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
    (bcrypt.compare as any).mockResolvedValueOnce(true);
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        user: {
          update: (jest.fn() as any).mockResolvedValue({}),
        },
        auditLog: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
      };
      return callback(tx);
    });
    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
      recaptchaToken: "valid-token",
    });
    expect(fetchSpy).toHaveBeenCalled();
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
    fetchSpy.mockRestore();
  });

  it("returns 500 when reCAPTCHA verification service throws an exception", async () => {
    process.env.ENABLE_RECAPTCHA = "true";
    process.env.RECAPTCHA_SECRET_KEY = "server-secret";
    const fetchSpy = jest
      .spyOn(globalThis, "fetch" as any)
      .mockRejectedValue(new Error("reCAPTCHA service down"));

    const res = await request(app).post("/api/users/login").send({
      email: "mups@example.com",
      password: "StrongP@ss1",
      recaptchaToken: "valid-token",
    });

    expect(fetchSpy).toHaveBeenCalled();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: "Security check service unavailable",
    });
    fetchSpy.mockRestore();
  });
});
