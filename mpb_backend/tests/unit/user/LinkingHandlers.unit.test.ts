/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma: any = {
    accountLink: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
    account: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
    },
};

jest.mock("../../../src/prisma", () => ({
    prisma: mockPrisma,
}));

const {
    getLinkedAccounts,
    linkMunicipalAccount,
    unlinkMunicipalAccount,
} = require("../../../src/user");

function createMockRes() {
    const res: any = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createAuthenticatedReq(overrides: any = {}) {
    return {
        auth: { userId: "9001015001081" },
        body: {},
        params: {},
        ...overrides,
    };
}

function createUnauthenticatedReq(overrides: any = {}) {
    return {
        auth: undefined,
        body: {},
        params: {},
        ...overrides,
    };
}