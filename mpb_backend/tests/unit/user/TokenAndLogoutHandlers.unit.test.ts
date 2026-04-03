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

jest.mock("jsonwebtoken", () => ({
  __esModule: true,
  default: {
    verify: jest.fn(),
    sign: jest.fn(),
  },
}));

const { newToken, logout } = require("../../../src/user");
const jwt = require("jsonwebtoken").default as {
  verify: jest.Mock;
  sign: jest.Mock;
};

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("Token and logout handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
    process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
    jwt.sign.mockReturnValue("new-access-token");
  });

  it("newToken returns 400 when refreshToken is missing", async () => {
    const res = createMockRes();

    await newToken({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "refreshToken is required",
    });
  });

  it("newToken returns 401 for an invalid refresh token", async () => {
    jwt.verify.mockImplementation(() => {
      throw new Error("bad token");
    });
    const res = createMockRes();

    await newToken({ body: { refreshToken: "bad-token" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid or expired refresh token",
    });
  });

  it("newToken returns 401 when the user does not exist", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    const res = createMockRes();

    await newToken({ body: { refreshToken } } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid refresh token",
    });
  });

  it("newToken returns 403 for an inactive user", async () => {
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
      refresh_token: refreshToken,
      status: "inactive",
    });
    const res = createMockRes();

    await newToken({ body: { refreshToken } } as any, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: "ACCOUNT_INACTIVE" });
  });

  it("newToken returns 401 when the stored refresh token does not match", async () => {
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
      refresh_token: "different-token",
      status: "active",
    });
    const res = createMockRes();

    await newToken({ body: { refreshToken } } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid refresh token",
    });
  });

  it("newToken returns 200 with a new access token on success", async () => {
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      south_african_id: "9001015001081",
      refresh_token: refreshToken,
      status: "active",
    });
    mockPrisma.userRole.findMany.mockResolvedValue([
      { role: { name: "Resident" } },
    ]);
    const res = createMockRes();

    await newToken({ body: { refreshToken } } as any, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0]).toHaveProperty("accessToken");
  });

  it("logout returns 400 when refreshToken is missing", async () => {
    const res = createMockRes();

    await logout({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "refreshToken is required",
    });
  });

  it("logout returns 401 for an invalid refresh token", async () => {
    jwt.verify.mockImplementation(() => {
      throw new Error("bad token");
    });
    const res = createMockRes();

    await logout({ body: { refreshToken: "bad-token" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid or expired refresh token",
    });
  });

  it("logout returns 401 when no matching refresh token is cleared", async () => {
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        user: {
          updateMany: (jest.fn() as any).mockResolvedValue({ count: 0 }),
        },
        auditLog: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
      };

      return callback(tx);
    });
    const res = createMockRes();

    await logout(
      {
        body: { refreshToken },
        ip: "::1",
        get: jest.fn().mockReturnValue("jest"),
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid refresh token",
    });
  });

  it("logout returns 200 when the refresh token is cleared successfully", async () => {
    const refreshToken = "valid-refresh-token";
    jwt.verify.mockReturnValue({
      sub: "9001015001081",
      type: "refresh",
    });
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = {
        user: {
          updateMany: (jest.fn() as any).mockResolvedValue({ count: 1 }),
        },
        auditLog: {
          create: (jest.fn() as any).mockResolvedValue({}),
        },
      };

      return callback(tx);
    });
    const res = createMockRes();

    await logout(
      {
        body: { refreshToken },
        ip: "::1",
        get: jest.fn().mockReturnValue("jest"),
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Logged out successfully",
    });
  });
});
