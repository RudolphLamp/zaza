/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma = {
  $transaction: jest.fn() as any,
  authOtp: {
    create: jest.fn() as any,
  },
  auditLog: {
    create: jest.fn() as any,
  },
};

class MockPrismaClientKnownRequestError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
    this.name = "PrismaClientKnownRequestError";
  }
}

jest.mock("../../../src/prisma", () => ({
  prisma: mockPrisma,
}));

// Mock both the generated client and the Prisma namespace
jest.mock("../../../src/generatedPrisma/client", () => ({
  Prisma: {
    PrismaClientKnownRequestError: MockPrismaClientKnownRequestError,
  },
}), { virtual: true });

jest.mock("bcrypt", () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

const { register } = require("../../../src/user");
const bcrypt = require("bcrypt").default as {
  hash: jest.Mock;
};

// Also mock sendEmail to avoid errors during registration tests
jest.mock("../../../src/user/sendEmail", () => ({
  sendEmail: jest.fn().mockResolvedValue({}),
}));

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("Register handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (bcrypt.hash as any).mockResolvedValue("hashed-password");
  });

  it("returns 400 when required fields are missing", async () => {
    const res = createMockRes();

    await register({ body: { email: "mups@example.com" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error:
        "south_african_id, first_name, last_name, email and password are required",
    });
  });

  it("returns 400 for invalid south african id format", async () => {
    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "bad-id",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "StrongP@ss1",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid south_african_id format",
    });
  });

  it("returns 400 for invalid name fields", async () => {
    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "A",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "StrongP@ss1",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid first_name or last_name",
    });
  });

  it("returns 400 for invalid email format", async () => {
    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "not-an-email",
          password: "StrongP@ss1",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid email format",
    });
  });

  it("returns 400 for a weak password", async () => {
    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "weak",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error:
        "Password must be 8-72 chars and include uppercase, lowercase, number and symbol",
    });
  });

  it("returns 400 for invalid phone number format", async () => {
    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "StrongP@ss1",
          phone_number: "bad-number",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid phone_number format",
    });
  });

  it("returns 201 with a sanitized public user on success", async () => {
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
            created_at: new Date("2026-03-17T08:00:00.000Z"),
            updated_at: new Date("2026-03-17T08:00:00.000Z"),
          }),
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

    (mockPrisma.authOtp.create as any).mockResolvedValue({});

    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "MUPS@example.com",
          password: "StrongP@ss1",
          phone_number: "0821234567",
          home_address: "123 Silver Lakes, Pretoria",
        },
        ip: "::1",
        get: jest.fn().mockReturnValue("jest"),
      } as any,
      res
    );

    expect(bcrypt.hash).toHaveBeenCalledWith("StrongP@ss1", 12);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "User registered successfully.",
      user: {
        south_african_id: "9001015001081",
        first_name: "Atidaishe",
        last_name: "Mupanemunda",
        email: "mups@example.com",
        phone_number: "0821234567",
        home_address: "123 Silver Lakes, Pretoria",
        status: "active",
        created_at: "2026-03-17T08:00:00.000Z",
        updated_at: "2026-03-17T08:00:00.000Z",
      },
    });
  });

  it("returns 409 when Prisma reports a duplicate user", async () => {
    const res = createMockRes();
    mockPrisma.$transaction.mockRejectedValue(
      new MockPrismaClientKnownRequestError("duplicate", "P2002")
    );

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "StrongP@ss1",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: "User already exists" });
  });

  it("returns 500 when the Resident role is missing", async () => {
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

    const res = createMockRes();

    await register(
      {
        body: {
          south_african_id: "9001015001081",
          first_name: "Atidaishe",
          last_name: "Mupanemunda",
          email: "mups@example.com",
          password: "StrongP@ss1",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Registration failed" });
  });
});
