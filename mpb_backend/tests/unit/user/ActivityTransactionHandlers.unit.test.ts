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