/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma = {
  user: {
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

jest.mock("bcrypt", () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

const { verifyId, resetPassword } = require("../../../src/user");
const bcrypt = require("bcrypt").default as {
  hash: jest.Mock;
};

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("Password reset handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("verifyId returns 400 when south_african_id is missing", async () => {
    const res = createMockRes();

    await verifyId({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "south_african_id is required",
    });
  });

  it("verifyId returns 400 for an invalid south_african_id format", async () => {
    const res = createMockRes();

    await verifyId({ body: { south_african_id: "123" } } as any, res);

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid south_african_id format",
    });
  });

  it("verifyId returns 200 when the ID lookup completes", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
    });
    const res = createMockRes();

    await verifyId({ body: { south_african_id: "9001015001081" }, ip: "10.0.0.1" } as any, res);

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { south_african_id: "9001015001081" },
      select: { south_african_id: true },
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "If the ID is registered, you may proceed to set a new password.",
      can_proceed: true,
    });
  });

  it("verifyId returns 500 when the database lookup fails", async () => {
    mockPrisma.user.findUnique.mockRejectedValue(new Error("db failed"));
    const res = createMockRes();

    await verifyId({ body: { south_african_id: "9001015001081" }, ip: "10.0.0.2" } as any, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to verify ID",
    });
  });

  it("verifyId returns 429 after too many repeated requests", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
    });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const res = createMockRes();

      await verifyId(
        { body: { south_african_id: "9001015001081" }, ip: "10.0.1.1" } as any,
        res
      );

      expect(res.status).toHaveBeenCalledWith(200);
    }

    const limitedRes = createMockRes();

    await verifyId(
      { body: { south_african_id: "9001015001081" }, ip: "10.0.1.1" } as any,
      limitedRes
    );

    expect(limitedRes.status).toHaveBeenCalledWith(429);
    expect(limitedRes.json).toHaveBeenCalledWith({
      error: "Too many requests",
    });
  });

  it("resetPassword returns 400 when south_african_id or password is missing", async () => {
    const res = createMockRes();

    await resetPassword({ body: { south_african_id: "9001015001081" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "south_african_id and password are required",
    });
  });

  it("resetPassword returns 400 for an invalid south_african_id format", async () => {
    const res = createMockRes();

    await resetPassword(
      { body: { south_african_id: "123", password: "StrongP@ss1" } } as any,
      res
    );

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid south_african_id format",
    });
  });

  it("resetPassword returns 400 for a weak password", async () => {
    const res = createMockRes();

    await resetPassword(
      { body: { south_african_id: "9001015001081", password: "weakpass" } } as any,
      res
    );

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error:
        "Password must be 8-72 chars and include uppercase, lowercase, number and symbol",
    });
  });

  it("resetPassword returns 404 when the user does not exist", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    const res = createMockRes();

    await resetPassword(
      { body: { south_african_id: "9001015001081", password: "StrongP@ss1" }, ip: "10.0.0.3" } as any,
      res
    );

    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: "User not found",
    });
  });

  it("resetPassword hashes the password and returns 200 on success", async () => {
    const tx = {
      user: {
        update: (jest.fn() as any).mockResolvedValue({}),
      },
      auditLog: {
        create: (jest.fn() as any).mockResolvedValue({}),
      },
    };

    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
    });
    bcrypt.hash.mockResolvedValue("hashed-password");
    mockPrisma.$transaction.mockImplementation(async (callback: any) => callback(tx));
    const res = createMockRes();

    await resetPassword(
      {
        body: { south_african_id: "9001015001081", password: "StrongP@ss1" },
        ip: "::1",
        get: jest.fn().mockReturnValue("jest"),
      } as any,
      res
    );

    expect(bcrypt.hash).toHaveBeenCalledWith("StrongP@ss1", 12);
    expect(tx.user.update).toHaveBeenCalledWith({
      where: { south_african_id: "9001015001081" },
      data: {
        password_hash: "hashed-password",
        updated_at: expect.any(Date),
      },
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Password updated successfully",
    });
  });

  it("resetPassword returns 429 after too many repeated reset attempts", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
    });
    bcrypt.hash.mockResolvedValue("hashed-password");
    mockPrisma.$transaction.mockImplementation(async () => undefined);

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const res = createMockRes();

      await resetPassword(
        {
          body: { south_african_id: "9001015001081", password: "StrongP@ss1" },
          ip: "10.0.2.1",
        } as any,
        res
      );

      expect(res.status).toHaveBeenCalledWith(200);
    }

    const limitedRes = createMockRes();

    await resetPassword(
      {
        body: { south_african_id: "9001015001081", password: "StrongP@ss1" },
        ip: "10.0.2.1",
      } as any,
      limitedRes
    );

    expect(limitedRes.status).toHaveBeenCalledWith(429);
    expect(limitedRes.json).toHaveBeenCalledWith({
      error: "Too many password reset attempts",
    });
  });

  it("resetPassword returns 500 when the transactional update fails", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
    });
    bcrypt.hash.mockResolvedValue("hashed-password");
    mockPrisma.$transaction.mockRejectedValue(new Error("tx failed"));
    const res = createMockRes();

    await resetPassword(
      { body: { south_african_id: "9001015001081", password: "StrongP@ss1" }, ip: "10.0.0.4" } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Password reset failed",
    });
  });
});
