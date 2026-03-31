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

describe("Linking handlers unit tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/users/linked -> getLinkedAccounts", () => {
        it("returns 401 when user is unauthorized", async () => {
            const req = createUnauthenticatedReq();
            const res = createMockRes();

            await getLinkedAccounts(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Unauthorized",
            });
        });

                it("returns 200 with empty array when user has no linked accounts", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.accountLink.findMany.mockResolvedValue([]);

            await getLinkedAccounts(req, res);

            expect(mockPrisma.accountLink.findMany).toHaveBeenCalledWith({
                where: {
                    south_african_id: "9001015001081",
                    is_active: true,
                },
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data: [],
            });
        });

                it("returns 200 with linked accounts when links exist", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();

            mockPrisma.accountLink.findMany.mockResolvedValue([
                { municipal_account_id: 101 },
                { municipal_account_id: 102 },
            ]);

            mockPrisma.account.findMany.mockResolvedValue([
                { account_id: 101, account_number: "ACC101" },
                { account_id: 102, account_number: "ACC102" },
            ]);

            await getLinkedAccounts(req, res);

            expect(mockPrisma.account.findMany).toHaveBeenCalledWith({
                where: {
                    account_id: { in: [101, 102] },
                },
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data: [
                    { account_id: 101, account_number: "ACC101" },
                    { account_id: 102, account_number: "ACC102" },
                ],
            });
        });

                it("returns 500 when fetching linked accounts fails", async () => {
            const req = createAuthenticatedReq();
            const res = createMockRes();
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

            mockPrisma.accountLink.findMany.mockRejectedValue(new Error("DB failure"));

            await getLinkedAccounts(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Failed to fetch linked accounts",
            });

            errorSpy.mockRestore();
        });
    });

     describe("POST /api/users/link -> linkMunicipalAccount", () => {
        it("returns 401 when user is unauthorized", async () => {
            const req = createUnauthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            await linkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Unauthorized",
            });
        });

                it("returns 400 when neither account_id nor account_number is provided", async () => {
            const req = createAuthenticatedReq({
                body: {},
            });
            const res = createMockRes();

            await linkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Missing required field. Provide account_id or account_number",
            });
        });

                it("returns 404 when municipal account is not found by account_id", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            mockPrisma.account.findUnique.mockResolvedValue(null);

            await linkMunicipalAccount(req, res);

            expect(mockPrisma.account.findUnique).toHaveBeenCalledWith({
                where: { account_id: 101 },
            });

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Municipal account not found",
            });
        });

                it("returns 404 when municipal account is not found by account_number", async () => {
            const req = createAuthenticatedReq({
                body: { account_number: "ACC123" },
            });
            const res = createMockRes();

            mockPrisma.account.findUnique.mockResolvedValue(null);

            await linkMunicipalAccount(req, res);

            expect(mockPrisma.account.findUnique).toHaveBeenCalledWith({
                where: { account_number: "ACC123" },
            });

            expect(res.status).toHaveBeenCalledWith(404);
        });

                it("returns 403 when account is already linked to another user", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            mockPrisma.account.findUnique.mockResolvedValue({
                account_id: 101,
                account_number: "ACC101",
            });

            mockPrisma.accountLink.findFirst
                .mockResolvedValueOnce({
                    id: 1,
                    south_african_id: "8001015001081",
                    municipal_account_id: 101,
                    is_active: true,
                });

            await linkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "This municipal account is already linked to another user",
            });
        });

                it("returns 409 when account is already linked to the same user", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            mockPrisma.account.findUnique.mockResolvedValue({
                account_id: 101,
                account_number: "ACC101",
            });

            mockPrisma.accountLink.findFirst
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce({
                    id: 2,
                    south_african_id: "9001015001081",
                    municipal_account_id: 101,
                    is_active: true,
                });

            await linkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "This account is already linked to your profile",
            });
        });

                it("returns 200 when an existing inactive link is reactivated", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            const account = {
                account_id: 101,
                account_number: "ACC101",
            };

            const existingInactiveLink = {
                id: 3,
                south_african_id: "9001015001081",
                municipal_account_id: 101,
                is_active: false,
            };

            const updatedLink = {
                ...existingInactiveLink,
                is_active: true,
            };

            mockPrisma.account.findUnique.mockResolvedValue(account);

            mockPrisma.accountLink.findFirst
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(existingInactiveLink);

            mockPrisma.accountLink.update.mockResolvedValue(updatedLink);

            await linkMunicipalAccount(req, res);

            expect(mockPrisma.accountLink.update).toHaveBeenCalledWith({
                where: { id: 3 },
                data: { is_active: true },
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                message: "Existing account link reactivated",
                data: {
                    link: updatedLink,
                    account,
                },
            });
        });

                it("returns 201 when a new municipal account is linked successfully", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();

            const account = {
                account_id: 101,
                account_number: "ACC101",
            };

            const newLink = {
                id: 4,
                south_african_id: "9001015001081",
                municipal_account_id: 101,
                is_active: true,
            };

            mockPrisma.account.findUnique.mockResolvedValue(account);

            mockPrisma.accountLink.findFirst
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null);

            mockPrisma.accountLink.create.mockResolvedValue(newLink);

            await linkMunicipalAccount(req, res);

            expect(mockPrisma.accountLink.create).toHaveBeenCalledWith({
                data: {
                    south_african_id: "9001015001081",
                    municipal_account_id: 101,
                    is_active: true,
                },
            });

                        expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                message: "Municipal account linked successfully",
                data: {
                    link: newLink,
                    account,
                },
            });
        });

                it("returns 500 when linking a municipal account fails", async () => {
            const req = createAuthenticatedReq({
                body: { account_id: 101 },
            });
            const res = createMockRes();
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

            mockPrisma.account.findUnique.mockRejectedValue(new Error("DB failure"));

            await linkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Failed to link municipal account",
            });

            errorSpy.mockRestore();
        });
    });

        describe("DELETE /api/users/unlink/:accountId -> unlinkMunicipalAccount", () => {
        it("returns 401 when user is unauthorized", async () => {
            const req = createUnauthenticatedReq({
                params: { accountId: "101" },
            });
            const res = createMockRes();

            await unlinkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Unauthorized",
            });
        });

                it("returns 400 for invalid accountId parameter", async () => {
            const req = createAuthenticatedReq({
                params: { accountId: "abc" },
            });
            const res = createMockRes();

            await unlinkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Invalid accountId parameter",
            });
        });

        it("returns 404 when linked account is not found", async () => {
            const req = createAuthenticatedReq({
                params: { accountId: "101" },
            });
            const res = createMockRes();

            mockPrisma.accountLink.findFirst.mockResolvedValue(null);

            await unlinkMunicipalAccount(req, res);

            expect(mockPrisma.accountLink.findFirst).toHaveBeenCalledWith({
                where: {
                    municipal_account_id: 101,
                    south_african_id: "9001015001081",
                },
            });

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Linked account not found",
            });
        });

                it("returns 200 when account is unlinked successfully", async () => {
            const req = createAuthenticatedReq({
                params: { accountId: "101" },
            });
            const res = createMockRes();

            mockPrisma.accountLink.findFirst.mockResolvedValue({
                id: 5,
                south_african_id: "9001015001081",
                municipal_account_id: 101,
                is_active: true,
            });

            mockPrisma.accountLink.update.mockResolvedValue({
                id: 5,
                is_active: false,
            });

            await unlinkMunicipalAccount(req, res);

            expect(mockPrisma.accountLink.update).toHaveBeenCalledWith({
                where: { id: 5 },
                data: { is_active: false },
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                message: "Account unlinked successfully",
            });
        });

                it("returns 500 when unlinking fails", async () => {
            const req = createAuthenticatedReq({
                params: { accountId: "101" },
            });
            const res = createMockRes();
            const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

            mockPrisma.accountLink.findFirst.mockRejectedValue(new Error("DB failure"));

            await unlinkMunicipalAccount(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: "Failed to unlink municipal account",
            });

            errorSpy.mockRestore();
        });
    });
});

// yarn --cwd mpb_backend jest --runTestsByPath --detectOpenHandles tests/unit/user/LinkingHandlers.unit.test.ts