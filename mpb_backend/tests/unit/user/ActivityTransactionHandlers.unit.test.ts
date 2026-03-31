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

        it("returns 200 with formatted activity history using defaults", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 1,
                    action: "USER_LOGIN",
                    details: {},
                    created_at: new Date("2026-03-31T10:00:00.000Z"),
                },
                {
                    audit_id: 2,
                    action: "ACCOUNT_LINKED",
                    details: null,
                    created_at: new Date("2026-03-31T11:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 1,
                        action: "USER_LOGIN",
                        description: "User logged in",
                        performedAt: "2026-03-31T10:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    },
                    {
                        id: 2,
                        action: "ACCOUNT_LINKED",
                        description: "A municipal account was linked",
                        performedAt: "2026-03-31T11:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    },
                ],
            });
        });

        it("uses description and actor from details when provided as an object", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 3,
                    action: "USER_PROFILE_UPDATED",
                    details: {
                        description: "Profile email updated",
                        actor: "System Admin",
                        status: "ok",
                    },
                    created_at: new Date("2026-03-31T12:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 3,
                        action: "USER_PROFILE_UPDATED",
                        description: "Profile email updated",
                        performedAt: "2026-03-31T12:00:00.000Z",
                        actor: "System Admin",
                        status: "ok",
                    },
                ],
            });
        });

        it("parses details when stored as a JSON string", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 4,
                    action: "USER_PASSWORD_RESET",
                    details: JSON.stringify({
                        description: "Password changed successfully",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    }),
                    created_at: new Date("2026-03-31T13:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 4,
                        action: "USER_PASSWORD_RESET",
                        description: "Password changed successfully",
                        performedAt: "2026-03-31T13:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    },
                ],
            });
        });

        it("falls back safely when details is invalid JSON", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 5,
                    action: "USER_LOGOUT",
                    details: "{invalid json}",
                    created_at: new Date("2026-03-31T14:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 5,
                        action: "USER_LOGOUT",
                        description: "User logged out",
                        performedAt: "2026-03-31T14:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    },
                ],
            });
        });

        it("returns failed status when action includes FAILED", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 6,
                    action: "USER_LOGIN_FAILED",
                    details: {},
                    created_at: new Date("2026-03-31T15:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 6,
                        action: "USER_LOGIN_FAILED",
                        description: "Account activity recorded",
                        performedAt: "2026-03-31T15:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "failed",
                    },
                ],
            });
        });

        it("returns failed status when details.status indicates failure", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 7,
                    action: "USER_LOGIN",
                    details: {
                        status: "failed",
                    },
                    created_at: new Date("2026-03-31T16:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 7,
                        action: "USER_LOGIN",
                        description: "User logged in",
                        performedAt: "2026-03-31T16:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "failed",
                    },
                ],
            });
        });

        it("omits actor when user name is unavailable and details actor is blank", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: null,
                last_name: null,
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 8,
                    action: "USER_LOGIN",
                    details: {
                        actor: "   ",
                    },
                    created_at: new Date("2026-03-31T17:00:00.000Z"),
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 8,
                        action: "USER_LOGIN",
                        description: "User logged in",
                        performedAt: "2026-03-31T17:00:00.000Z",
                        status: "ok",
                    },
                ],
            });
        });

        it("uses epoch fallback when created_at is missing", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([
                {
                    audit_id: 9,
                    action: "USER_LOGIN",
                    details: {},
                    created_at: null,
                },
            ]);

            await getUserActivityHistory(req, res);

            expect(res.json).toHaveBeenCalledWith({
                status: "success",
                data: [
                    {
                        id: 9,
                        action: "USER_LOGIN",
                        description: "User logged in",
                        performedAt: "1970-01-01T00:00:00.000Z",
                        actor: "Sarah Mbeki",
                        status: "ok",
                    },
                ],
            });
        });

        it("uses clamped pagination values", async () => {
            const req = createAuthenticatedReq({
                query: {
                    limit: "999",
                    skip: "-5",
                },
            });
            const res = createMockRes();

            mockPrisma.user.findUnique.mockResolvedValue({
                first_name: "Sarah",
                last_name: "Mbeki",
            });

            mockPrisma.auditLog.findMany.mockResolvedValue([]);

            await getUserActivityHistory(req, res);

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
                take: 50,
                skip: 0,
            });
        });

        it("returns 500 when fetching activity history fails", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

            mockPrisma.user.findUnique.mockRejectedValue(new Error("DB failure"));

            await getUserActivityHistory(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                error: "Failed to retrieve activity history.",
            });

            errorSpy.mockRestore();
        });
    });
});

// yarn --cwd mpb_backend jest --runTestsByPath --detectOpenHandles tests/unit/user/ActivityTransactionHandlers.unit.test.ts


























  
     

       

          

      
    

        

       

        

        

        

           
        

    
        
       

        

            

        