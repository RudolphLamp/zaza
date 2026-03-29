/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma: any = {
    user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    userRole: {
        findMany: jest.fn(),
        deleteMany: jest.fn(),
        create: jest.fn(),
    },
    role: {
        findFirst: jest.fn(),
    },
    auditLog: {
        create: jest.fn(),
    },
    $transaction: jest.fn(),
};

const mockJwt = {
    verify: jest.fn(),
};

jest.mock("jsonwebtoken", () => {
    class TokenExpiredError extends Error { }
    class JsonWebTokenError extends Error { }

    return {
        verify: mockJwt.verify,
        TokenExpiredError,
        JsonWebTokenError,
        default: {
            verify: mockJwt.verify,
            TokenExpiredError,
            JsonWebTokenError,
        },
    };
});