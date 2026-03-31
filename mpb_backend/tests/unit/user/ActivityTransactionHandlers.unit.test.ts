/// <reference types="jest" />
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockPrisma: any = {
    user: {
        findUnique: jest.fn(),
    },
    auditLog: {
        findMany: jest.fn(),
    },
};

jest.mock("../../../src/prisma", () => ({
    prisma: mockPrisma,
}));

const { getUserActivityHistory } = require("../../../src/user/ActivityHandlers");

function createMockRes() {
    const res: any = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createAuthenticatedReq(overrides: any = {}) {
    return {
        auth: { userId: "9001015001081" },
        query: {},
        ...overrides,
    };
}

function createUnauthenticatedReq(overrides: any = {}) {
    return {
        auth: undefined,
        query: {},
        ...overrides,
    };
}

describe("Activity transaction handlers unit tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/users/activity-history -> getUserActivityHistory", () => {
        it("returns 401 when user is unauthorized", async () => {
            const req = createUnauthenticatedReq();
            const res = createMockRes();

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                error: "Missing or invalid Authorization header",
            });
        });