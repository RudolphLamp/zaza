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

jest.mock("../../../src/prisma", () => ({
    prisma: mockPrisma,
}));

const {
    getAdminUsers,
    updateUserRoleAsAdmin,
    updateUserStatusAsAdmin,
} = require("../../../src/user");

function createMockRes() {
    const res: any = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createAdminReq(overrides: any = {}) {
    const headers =
        overrides.headers !== undefined
            ? overrides.headers
            : { authorization: "Bearer fake-admin-token" };

    return {
        headers,
        get: (name: string) => headers[name.toLowerCase()],
        params: {},
        body: {},
        ...overrides,
    };
}

function mockValidAccessToken() {
    mockJwt.verify.mockReturnValue({
        sub: "9001015001081",
        type: "access",
    });
}

function mockAdminAccess() {
    mockValidAccessToken();
    mockPrisma.userRole.findMany.mockResolvedValue([
        { role: { name: "Admin" } },
    ]);
}

function mockNonAdminAccess() {
    mockValidAccessToken();
    mockPrisma.userRole.findMany.mockResolvedValue([
        { role: { name: "Resident" } },
    ]);
}

describe("Admin user management endpoint unit tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockJwt.verify.mockReturnValue({
            sub: "9001015001081",
            type: "access",
        });

        mockPrisma.user.findUnique.mockResolvedValue({
            south_african_id: "9001015001081",
            status: "active",
        });

        mockPrisma.userRole.findMany.mockResolvedValue([
            { role: { name: "Admin" } },
        ]);
    });

    describe("GET /api/users/admin/list -> getAdminUsers", () => {
        it("returns 401 when no authorization header is provided", async () => {
            const res = createMockRes();
            const req = createAdminReq({ headers: {} });

            await getAdminUsers(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
        });

        it("returns 403 when requester is not an admin", async () => {
            const res = createMockRes();
            const req = createAdminReq();

            mockNonAdminAccess();

            await getAdminUsers(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
        });

        it("returns 200 with admin-facing user list", async () => {
            const res = createMockRes();
            const req = createAdminReq();

            mockPrisma.user.findMany.mockResolvedValue([
                {
                    south_african_id: "9001015001081",
                    first_name: "Sarah",
                    last_name: "Mbeki",
                    email: "sarah@example.com",
                    status: "active",
                    created_at: new Date("2026-03-24T15:26:22.455Z"),
                    user_roles: [{ role: { name: "Admin" } }],
                    audit_logs: [
                        { created_at: new Date("2026-03-24T15:26:22.455Z") },
                    ],
                },
            ]);

            await getAdminUsers(req, res);

            expect(mockPrisma.user.findMany).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                users: [
                    {
                        south_african_id: "9001015001081",
                        first_name: "Sarah",
                        last_name: "Mbeki",
                        email: "sarah@example.com",
                        roles: ["Admin"],
                        account_status: "active",
                        created_at: "2026-03-24T15:26:22.455Z",
                        last_login_at: "2026-03-24T15:26:22.455Z",
                    },
                ],
            });
        });

        it("returns 500 when fetching admin users fails", async () => {
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => { });
            const res = createMockRes();
            const req = createAdminReq();

            mockPrisma.user.findMany.mockRejectedValue(new Error("DB failure"));

            await getAdminUsers(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            errorSpy.mockRestore();
        });
    });

    describe("PATCH /api/users/admin/:southAfricanId/role -> updateUserRoleAsAdmin", () => {
        it("returns 401 when no authorization header is provided", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                headers: {},
                params: { southAfricanId: "9001015001081" },
                body: { role: "Resident" },
            });

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
        });

        it("returns 403 when requester is not an admin", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { role: "Resident" },
            });

            mockNonAdminAccess();

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
        });

        it("returns 403 when admin attempts to update their own role", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "9001015001081" },
                body: { role: "Resident" },
            });

            mockAdminAccess();

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
        });


        it("returns 400 for invalid south_african_id format", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "123" },
                body: { role: "Resident" },
            });

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });

        it("returns 400 when role is missing", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "9001015001081" },
                body: {},
            });

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });

        it("returns 400 when role is invalid", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { role: "SuperUser" },
            });

            mockPrisma.$transaction.mockImplementation(async (callback: any) => {
                const tx: any = {
                    user: {
                        findUnique: async () => ({
                            south_african_id: "8001015001081",
                            first_name: "Sarah",
                            last_name: "Mbeki",
                            email: "sarah@example.com",
                        }),
                    },
                    role: {
                        findFirst: async () => null,
                    },
                    userRole: {
                        deleteMany: async () => ({ count: 0 }),
                        create: async () => ({}),
                        findMany: async () => [],
                    },
                    auditLog: {
                        create: async () => ({}),
                    },
                };

                return callback(tx);
            });

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });

        it("returns 404 when user is not found", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { role: "Resident" },
            });

            mockPrisma.$transaction.mockImplementation(async (callback: any) => {
                const tx: any = {
                    user: {
                        findUnique: async () => null,
                    },
                    role: {
                        findFirst: async () => ({ role_id: 1, name: "Resident" }),
                    },
                    userRole: {
                        deleteMany: async () => ({ count: 0 }),
                        create: async () => ({}),
                        findMany: async () => [],
                    },
                    auditLog: {
                        create: async () => ({}),
                    },
                };

                return callback(tx);
            });

            await updateUserRoleAsAdmin(req, res);

            expect(mockPrisma.$transaction).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(404);
        });

        it("returns 200 when role is updated successfully", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { role: "Resident" },
            });

            mockPrisma.$transaction.mockImplementation(async (callback: any) => {
                const tx: any = {
                    user: {
                        findUnique: async () => ({
                            south_african_id: "8001015001081",
                            first_name: "Sarah",
                            last_name: "Mbeki",
                            email: "sarah@example.com",
                            updated_at: new Date("2026-03-24T15:27:06.393Z"),
                        }),
                        update: async () => ({
                            updated_at: new Date("2026-03-24T15:27:06.393Z"),
                        }),
                    },
                    role: {
                        findFirst: async () => ({
                            role_id: 1,
                            name: "Resident",
                        }),
                    },
                    userRole: {
                        deleteMany: async () => ({ count: 1 }),
                        create: async () => ({}),
                        findMany: async () => [{ role: { name: "Resident" } }],
                    },
                    auditLog: {
                        create: async () => ({}),
                    },
                };

                return callback(tx);
            });

            await updateUserRoleAsAdmin(req, res);

            expect(mockPrisma.$transaction).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "User role updated successfully",
                user: {
                    south_african_id: "8001015001081",
                    first_name: "Sarah",
                    last_name: "Mbeki",
                    email: "sarah@example.com",
                    roles: ["Resident"],
                    updated_at: "2026-03-24T15:27:06.393Z",
                },
            });
        });

        it("returns 500 when updating role fails", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { role: "Resident" },
            });
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => { });
            mockPrisma.$transaction.mockRejectedValue(new Error("DB failure"));

            await updateUserRoleAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            errorSpy.mockRestore();
        });
    });

    describe("PATCH /api/users/admin/:southAfricanId/status -> updateUserStatusAsAdmin", () => {
        it("returns 401 when no authorization header is provided", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                headers: {},
                params: { southAfricanId: "9001015001081" },
                body: { status: "suspended" },
            });

            await updateUserStatusAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
        });

        it("returns 403 when requester is not an admin", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { status: "suspended" },
            });

            mockNonAdminAccess();

            await updateUserStatusAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
        });

        it("returns 400 for invalid south_african_id format", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "123" },
                body: { status: "suspended" },
            });

            await updateUserStatusAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });

        it("returns 400 for invalid status value", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "9001015001081" },
                body: { status: "banana" },
            });

            await updateUserStatusAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
        });

        it("returns 404 when user is not found", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { status: "suspended" },
            });

            mockPrisma.$transaction.mockImplementation(async (callback: any) => {
                const tx: any = {
                    user: {
                        findUnique: async () => null,
                        update: async () => {
                            throw new Error("should not update");
                        },
                    },
                    auditLog: {
                        create: async () => ({}),
                    },
                };

                return callback(tx);
            });

            await updateUserStatusAsAdmin(req, res);

            expect(mockPrisma.$transaction).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(404);
        });

        it("returns 200 when status is updated successfully", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { status: "suspended" },
            });

            mockPrisma.$transaction.mockImplementation(async (callback: any) => {
                const tx: any = {
                    user: {
                        findUnique: async () => ({
                            south_african_id: "8001015001081",
                            first_name: "Sarah",
                            last_name: "Mbeki",
                            email: "sarah@example.com",
                        }),
                        update: async () => ({
                            south_african_id: "8001015001081",
                            first_name: "Sarah",
                            last_name: "Mbeki",
                            email: "sarah@example.com",
                            status: "suspended",
                            updated_at: new Date("2026-03-24T15:27:46.940Z"),
                        }),
                    },
                    auditLog: {
                        create: async () => ({}),
                    },
                };

                return callback(tx);
            });

            await updateUserStatusAsAdmin(req, res);

            expect(mockPrisma.$transaction).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "User status updated successfully",
                user: {
                    south_african_id: "8001015001081",
                    first_name: "Sarah",
                    last_name: "Mbeki",
                    email: "sarah@example.com",
                    account_status: "suspended",
                    updated_at: "2026-03-24T15:27:46.940Z",
                },
            });
        });


        it("returns 500 when updating status fails", async () => {
            const res = createMockRes();
            const req = createAdminReq({
                params: { southAfricanId: "8001015001081" },
                body: { status: "suspended" },
            });
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => { });
            mockPrisma.$transaction.mockRejectedValue(new Error("DB failure"));

            await updateUserStatusAsAdmin(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            errorSpy.mockRestore();
        });
    });
});

// yarn --cwd mpb_backend jest --runTestsByPath --detectOpenHandles  tests/unit/user/AdminHandlers.unit.test.ts --roots