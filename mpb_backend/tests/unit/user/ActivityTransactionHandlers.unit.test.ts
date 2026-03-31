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

                it("returns 200 with empty activity list when no logs exist", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([]);

            await getUserActivityHistory(req, res);

            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
                where: { south_african_id: "9001015001081" },
                select: { first_name: true, last_name: true },
            });

            expect(mockPrisma.auditLog.findMany).toHaveBeenCalledWith({
                where: {
                    south_african_id: "9001015001081",
                    action: {
                        in: [
                            "USER_REGISTERED",
                            "USER_REGISTERED_AND_VERIFIED",
                            "USER_LOGIN",
                            "USER_LOGIN_VIA_OTP",
                            "USER_LOGOUT",
                            "USER_PASSWORD_RESET",
                            "USER_PROFILE_UPDATED",
                            "ACCOUNT_LINKED",
                            "ACCOUNT_UNLINKED",
                            "ADMIN_USER_ROLE_CHANGED",
                            "ADMIN_USER_STATUS_CHANGED",
                        ],
                    },
                },
                orderBy: { created_at: "desc" },
                take: 20,
                skip: 0,
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [],
            });
        });