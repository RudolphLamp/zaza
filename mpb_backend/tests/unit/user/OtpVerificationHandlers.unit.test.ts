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

const { verifyOtp } = require("../../../src/user");

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("OTP verification handler unit tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("verifyOtp returns 410 with OTP_DISABLED for an empty payload", async () => {
    const res = createMockRes();

    await verifyOtp({ body: {} } as any, res);

    expect(res.status).toHaveBeenCalledWith(410);
    expect(res.json).toHaveBeenCalledWith({ error: "OTP_DISABLED" });
  });

  it("verifyOtp returns 410 with OTP_DISABLED even when an OTP payload is provided", async () => {
    const res = createMockRes();

    await verifyOtp(
      {
        body: {
          south_african_id: "9001015001081",
          otp: "123456",
        },
      } as any,
      res
    );

    expect(res.status).toHaveBeenCalledWith(410);
    expect(res.json).toHaveBeenCalledWith({ error: "OTP_DISABLED" });
  });
});
