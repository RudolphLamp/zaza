/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import jwt from "jsonwebtoken";

const mockPrisma = {
  user: {
    findMany: jest.fn() as any,
    findUnique: jest.fn() as any,
  },
  userRole: {
    findMany: jest.fn() as any,
  },
  auditLog: {
    create: jest.fn() as any,
  },
  $transaction: jest.fn() as any,
};

jest.mock("../../../src/prisma", () => ({
  prisma: mockPrisma,
}));

jest.mock(
  "../../../src/generatedPrisma/client", () => ({
    Prisma: {
      PrismaClientKnownRequestError: class PrismaClientKnownRequestError extends Error {
        code: string;
        constructor(message: string, code: string) {
          super(message);
          this.code = code;
        }
      },
    },
  }),
  { virtual: true }
);

jest.mock("bcrypt", () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

const userModule = require("../../../src/user");
const { getUsers, login, newToken, logout, verifyOtp } = userModule;
const bcrypt = require("bcrypt").default as {
  hash: jest.Mock;
  compare: jest.Mock;
};

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("User handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
    process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
    process.env.ENABLE_RECAPTCHA = "false";
    delete process.env.RECAPTCHA_SECRET_KEY;
  });

  it("getUsers returns multiple sanitized public user records", async () => {
    const accessToken = jwt.sign(
      { sub: "9001015001081", roles: ["Admin"], type: "access" },
      process.env.ACCESS_TOKEN_SECRET as string
    );

    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
      status: "active",
    });
    mockPrisma.userRole.findMany.mockResolvedValue([{ role: { name: "Admin" } }]);
    mockPrisma.user.findMany.mockResolvedValue([
      {
        south_african_id: "9001015001081",
        first_name: "Atidaishe",
        last_name: "Mupanemunda",
        email: "mups@example.com",
        phone_number: "0821234567",
        home_address: "123 Silver Lakes, Pretoria",
        status: "active",
        created_at: new Date("2026-03-16T08:00:00.000Z"),
        updated_at: new Date("2026-03-16T09:00:00.000Z"),
      },
      {
        south_african_id: "8505205123085",
        first_name: "Thabo",
        last_name: "Dlamini",
        email: "thabo@example.com",
        phone_number: null,
        home_address: null,
        status: "inactive",
        created_at: new Date("2026-03-16T10:00:00.000Z"),
        updated_at: new Date("2026-03-16T11:00:00.000Z"),
        password_hash: "should-not-leak",
      },
    ]);

    const res = createMockRes();

    await getUsers(
      {
        get: jest.fn((header: string) =>
          header.toLowerCase() === "authorization"
            ? `Bearer ${accessToken}`
            : undefined
        ),
        body: {},
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      {
        south_african_id: "9001015001081",
        first_name: "Atidaishe",
        last_name: "Mupanemunda",
        email: "mups@example.com",
        phone_number: "0821234567",
        home_address: "123 Silver Lakes, Pretoria",
        status: "active",
        created_at: "2026-03-16T08:00:00.000Z",
        updated_at: "2026-03-16T09:00:00.000Z",
      },
      {
        south_african_id: "8505205123085",
        first_name: "Thabo",
        last_name: "Dlamini",
        email: "thabo@example.com",
        phone_number: null,
        home_address: null,
        status: "inactive",
        created_at: "2026-03-16T10:00:00.000Z",
        updated_at: "2026-03-16T11:00:00.000Z",
      },
    ]);
    expect(res.json.mock.calls[0][0][1]).not.toHaveProperty("password_hash");
  });

  it("getUsers returns 500 when the database query fails", async () => {
    const accessToken = jwt.sign(
      { sub: "9001015001081", roles: ["Admin"], type: "access" },
      process.env.ACCESS_TOKEN_SECRET as string
    );

    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
      status: "active",
    });
    mockPrisma.userRole.findMany.mockResolvedValue([{ role: { name: "Admin" } }]);
    mockPrisma.user.findMany.mockRejectedValue(new Error("db failed"));
    const res = createMockRes();

    await getUsers(
      {
        get: jest.fn((header: string) =>
          header.toLowerCase() === "authorization"
            ? `Bearer ${accessToken}`
            : undefined
        ),
        body: {},
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to fetch users",
    });
  });

  it("verifyOtp returns 400 when email or otp is missing", async () => {
    const res = createMockRes();

    await verifyOtp({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "email and otp are required" });
  });

  it("login returns 400 when email or password is missing", async () => {
    const res = createMockRes();

    await login({ body: { email: "mups@example.com" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "email and password are required",
    });
  });

  it("login returns 401 for an unknown user after dummy bcrypt comparison", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    (bcrypt.compare as any).mockResolvedValue(false);
    const res = createMockRes();

    await login(
      { body: { email: "mups@example.com", password: "StrongP@ss1" } } as any,
      res
    );

    expect(bcrypt.compare).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid credentials" });
  });

  it("newToken returns 400 when refreshToken is missing", async () => {
    const res = createMockRes();

    await newToken({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "refreshToken is required",
    });
  });

  it("logout returns 400 when refreshToken is missing", async () => {
    const res = createMockRes();

    await logout({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "refreshToken is required",
    });
  });
});
