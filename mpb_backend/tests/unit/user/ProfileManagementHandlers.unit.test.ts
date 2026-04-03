/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma = {
  user: {
    findUnique: jest.fn() as any,
    update: jest.fn() as any,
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
    TokenExpiredError: class TokenExpiredError extends Error {},
    JsonWebTokenError: class JsonWebTokenError extends Error {},
  },
  TokenExpiredError: class TokenExpiredError extends Error {},
  JsonWebTokenError: class JsonWebTokenError extends Error {},
}));

const { getProfile, updateProfile } = require("../../../src/user");
const { Prisma } = require("../../../src/generatedPrisma/client");
const jwt = require("jsonwebtoken").default as {
  verify: jest.Mock;
  TokenExpiredError: new (...args: any[]) => Error;
  JsonWebTokenError: new (...args: any[]) => Error;
};

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

function createKnownRequestError(code: string) {
  const error = Object.create(Prisma.PrismaClientKnownRequestError.prototype);
  error.code = code;
  error.clientVersion = "7.4.2";
  error.meta = {};
  error.message = `Prisma error ${code}`;
  return error;
}

describe("Profile management handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
  });

  it("getProfile returns 401 when access_token is missing", async () => {
    const res = createMockRes();

    await getProfile({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Missing access_token in request body",
    });
  });

  it("getProfile returns 401 when the JWT payload is missing sub or has the wrong token type", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "refresh" });
    const res = createMockRes();

    await getProfile({ body: { access_token: "bad-access-token" } } as any, res);

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid token type or missing token",
    });
  });

  it("getProfile returns 404 when the user record is not found", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.findUnique.mockResolvedValue(null);
    const res = createMockRes();

    await getProfile({ body: { access_token: "valid-access-token" } } as any, res);

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { south_african_id: "9001015001081" },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
      },
    });
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: "User with these credentials not found",
    });
  });

  it("getProfile returns 401 when the access token has expired", async () => {
    jwt.verify.mockImplementation(() => {
      throw new jwt.TokenExpiredError("jwt expired");
    });
    const res = createMockRes();

    await getProfile({ body: { access_token: "expired-access-token" } } as any, res);

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "The access token has expired",
    });
  });

  it("getProfile returns 401 when jwt verification fails", async () => {
    jwt.verify.mockImplementation(() => {
      throw new jwt.JsonWebTokenError("invalid token");
    });
    const res = createMockRes();

    await getProfile({ body: { access_token: "invalid-access-token" } } as any, res);

    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid token type or missing token",
    });
  });

  it("getProfile returns 200 with the selected profile fields on success", async () => {
    const profile = {
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
    };

    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    const res = createMockRes();

    await getProfile({ body: { access_token: "valid-access-token" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(profile);
  });

  it("getProfile returns 404 when prisma raises P2025", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.findUnique.mockRejectedValue(createKnownRequestError("P2025"));
    const res = createMockRes();

    await getProfile({ body: { access_token: "valid-access-token" } } as any, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: "User with these credentials not found",
    });
  });

  it("updateProfile returns 401 when access_token is missing", async () => {
    const res = createMockRes();

    await updateProfile({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Missing access_token in request body",
    });
  });

  it("updateProfile returns 400 when no updatable fields are provided", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    const res = createMockRes();

    await updateProfile({ body: { access_token: "valid-access-token" } } as any, res);

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error:
        "No field has been provided for update. At least one of first_name, last_name, email, phone_number or home_address must be provided.",
    });
  });

  it("updateProfile returns 400 for an invalid first_name", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          first_name: "Atidaishe!",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid first_name. Cannot contain special characters.",
    });
  });

  it("updateProfile returns 400 for an invalid last_name", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          last_name: "D!",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid last_name. Cannot contain special characters.",
    });
  });

  it("updateProfile returns 400 for an invalid email", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          email: "not-an-email",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid email format. Must be in the format example@domain.com",
    });
  });

  it("updateProfile returns 400 for an invalid phone_number", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          phone_number: "abc-not-a-phone",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Invalid phone_number format. Must be 10 digits in length with characters 0-9",
    });
  });

  it("updateProfile normalizes fields and returns 200 on success", async () => {
    const updatedUser = {
      first_name: "Atidaishe",
      last_name: "Mupanemunda",
      email: "mups@example.com",
      phone_number: "0821234567",
      home_address: "123 Silver Lakes, Pretoria",
    };

    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.update.mockResolvedValue(updatedUser);
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          first_name: "  Atidaishe  ",
          last_name: "Mupanemunda",
          email: " MUPS@EXAMPLE.COM ",
          phone_number: "082 123 4567",
          home_address: " 123 Silver Lakes, Pretoria ",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { south_african_id: "9001015001081" },
      data: {
        first_name: "Atidaishe",
        last_name: "Mupanemunda",
        email: "mups@example.com",
        phone_number: "0821234567",
        home_address: "123 Silver Lakes, Pretoria",
        updated_at: expect.any(Date),
      },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone_number: true,
        home_address: true,
      },
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  });

  it("updateProfile returns 409 when the email update violates uniqueness", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.update.mockRejectedValue(createKnownRequestError("P2002"));
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          email: "duplicate@example.com",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: "User with this email already exists",
    });
  });

  it("updateProfile returns 404 when prisma raises P2025", async () => {
    jwt.verify.mockReturnValue({ sub: "9001015001081", type: "access" });
    mockPrisma.user.update.mockRejectedValue(createKnownRequestError("P2025"));
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "valid-access-token",
          email: "mups@example.com",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: "User with these credentials not found",
    });
  });

  it("updateProfile returns 401 when the access token has expired", async () => {
    jwt.verify.mockImplementation(() => {
      throw new jwt.TokenExpiredError("jwt expired");
    });
    const res = createMockRes();

    await updateProfile(
      {
        body: {
          access_token: "expired-access-token",
          email: "mups@example.com",
        },
      } as any,
      res
    );

    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "The access token has expired",
    });
  });
});
