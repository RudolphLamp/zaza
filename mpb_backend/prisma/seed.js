"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var node_path_1 = require("node:path");
var dotenv_1 = require("dotenv");
var bcrypt_1 = require("bcrypt");
var adapter_pg_1 = require("@prisma/adapter-pg");
var client_1 = require("../src/generatedPrisma/client");
(0, dotenv_1.config)({ path: node_path_1.default.resolve(process.cwd(), "../.env") });
(0, dotenv_1.config)();
var connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL is required to run Prisma seed.");
}
var adapter = new adapter_pg_1.PrismaPg({ connectionString: connectionString });
var prisma = new client_1.PrismaClient({ adapter: adapter });
var permissions = [
    {
        permission_name: "view_profile",
        description: "Ability to view own profile information",
    },
    {
        permission_name: "edit_profile",
        description: "Ability to update own profile information",
    },
    {
        permission_name: "link_account",
        description: "Ability to link a municipal account to a user profile",
    },
    {
        permission_name: "report_fault",
        description: "Ability to report a municipal fault (leak, outage, etc.)",
    },
    {
        permission_name: "view_assigned_tasks",
        description: "Ability to view assigned work orders/tasks",
    },
    {
        permission_name: "update_task_status",
        description: "Ability to update progress on a work order",
    },
    {
        permission_name: "dispatch_artisan",
        description: "Ability to create/assign/dispatch work orders to field staff",
    },
    {
        permission_name: "manage_users",
        description: "System-wide user and role management",
    },
];
var roles = [
    {
        name: "Resident",
        description: "Citizen portal user: manages profile, links accounts, reports faults",
    },
    {
        name: "Worker",
        description: "FieldOps user: views assigned tasks and updates task status",
    },
    {
        name: "Artisan",
        description: "Dispatcher user: dispatches/assigns tasks and manages workflow",
    },
    {
        name: "Admin",
        description: "System administrator: manages users and roles",
    },
];
var rolePermissionMatrix = {
    Resident: ["view_profile", "edit_profile", "link_account", "report_fault"],
    Worker: ["view_profile", "view_assigned_tasks", "update_task_status"],
    Artisan: ["view_profile", "dispatch_artisan", "report_fault"],
    Admin: ["manage_users", "view_profile"],
};
var users = [
    {
        south_african_id: "9001015001081",
        first_name: "Sarah",
        last_name: "Mbeki",
        email: "sarah.m@email.co.za",
        home_address: "123 Silver Lakes, Pretoria",
        phone_number: "0821234567",
        status: "active",
    },
    {
        south_african_id: "8505205123085",
        first_name: "Thabo",
        last_name: "Dlamini",
        email: "thabo.d@pretoria.gov.za",
        home_address: "45 Burnett St, Hatfield",
        phone_number: "0712345678",
        status: "active",
    },
    {
        south_african_id: "7811125001089",
        first_name: "John",
        last_name: "Smith",
        email: "jsmith@pretoria.gov.za",
        home_address: "12 Dispatch Ave, Arcadia",
        phone_number: "0823456789",
        status: "active",
    },
    {
        south_african_id: "9503155001084",
        first_name: "Admin",
        last_name: "User",
        email: "admin@misp.co.za",
        home_address: "1 Municipal Plaza, Pretoria",
        phone_number: "0121111111",
        status: "active",
    },
];
var userRoleMap = {
    "9001015001081": "Resident",
    "8505205123085": "Worker",
    "7811125001089": "Artisan",
    "9503155001084": "Admin",
};
var accountLinks = [
    { south_african_id: "9001015001081", municipal_account_id: 1, is_active: true },
    { south_african_id: "9001015001081", municipal_account_id: 2, is_active: true },
];
var auditLogs = [
    {
        south_african_id: "9001015001081",
        action: "USER_SEEDED",
        details: { note: "Seeded demo resident" },
    },
    {
        south_african_id: "8505205123085",
        action: "USER_SEEDED",
        details: { note: "Seeded demo worker" },
    },
    {
        south_african_id: "7811125001089",
        action: "USER_SEEDED",
        details: { note: "Seeded demo artisan" },
    },
    {
        south_african_id: "9503155001084",
        action: "USER_SEEDED",
        details: { note: "Seeded demo admin" },
    },
];
function seedPermissionsAndRoles() {
    return __awaiter(this, void 0, void 0, function () {
        var _i, permissions_1, permission, _a, roles_1, role;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _i = 0, permissions_1 = permissions;
                    _b.label = 1;
                case 1:
                    if (!(_i < permissions_1.length)) return [3 /*break*/, 4];
                    permission = permissions_1[_i];
                    return [4 /*yield*/, prisma.permission.upsert({
                            where: { permission_name: permission.permission_name },
                            update: {},
                            create: permission,
                        })];
                case 2:
                    _b.sent();
                    _b.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4:
                    _a = 0, roles_1 = roles;
                    _b.label = 5;
                case 5:
                    if (!(_a < roles_1.length)) return [3 /*break*/, 8];
                    role = roles_1[_a];
                    return [4 /*yield*/, prisma.role.upsert({
                            where: { name: role.name },
                            update: {},
                            create: role,
                        })];
                case 6:
                    _b.sent();
                    _b.label = 7;
                case 7:
                    _a++;
                    return [3 /*break*/, 5];
                case 8: return [2 /*return*/];
            }
        });
    });
}
function seedRolePermissions() {
    return __awaiter(this, void 0, void 0, function () {
        var existingRoles, existingPermissions, roleIdByName, permissionIdByName, records, _i, _a, _b, roleName, permissionNames, roleId, _c, permissionNames_1, permissionName, permissionId;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, prisma.role.findMany({
                        select: { role_id: true, name: true },
                    })];
                case 1:
                    existingRoles = _d.sent();
                    return [4 /*yield*/, prisma.permission.findMany({
                            select: { permission_id: true, permission_name: true },
                        })];
                case 2:
                    existingPermissions = _d.sent();
                    roleIdByName = new Map(existingRoles.map(function (role) { return [role.name, role.role_id]; }));
                    permissionIdByName = new Map(existingPermissions.map(function (permission) { return [permission.permission_name, permission.permission_id]; }));
                    records = [];
                    for (_i = 0, _a = Object.entries(rolePermissionMatrix); _i < _a.length; _i++) {
                        _b = _a[_i], roleName = _b[0], permissionNames = _b[1];
                        roleId = roleIdByName.get(roleName);
                        if (!roleId) {
                            continue;
                        }
                        for (_c = 0, permissionNames_1 = permissionNames; _c < permissionNames_1.length; _c++) {
                            permissionName = permissionNames_1[_c];
                            permissionId = permissionIdByName.get(permissionName);
                            if (!permissionId) {
                                continue;
                            }
                            records.push({ role_id: roleId, permission_id: permissionId });
                        }
                    }
                    if (!(records.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, prisma.rolePermission.createMany({
                            data: records,
                            skipDuplicates: true,
                        })];
                case 3:
                    _d.sent();
                    _d.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    });
}
function seedUsers() {
    return __awaiter(this, void 0, void 0, function () {
        var _i, users_1, user, password_hash;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _i = 0, users_1 = users;
                    _a.label = 1;
                case 1:
                    if (!(_i < users_1.length)) return [3 /*break*/, 5];
                    user = users_1[_i];
                    return [4 /*yield*/, bcrypt_1.default.hash("StrongP@ss1", 10)];
                case 2:
                    password_hash = _a.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { south_african_id: user.south_african_id },
                            update: {},
                            create: __assign(__assign({}, user), { password_hash: password_hash }),
                        })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 1];
                case 5: return [2 /*return*/];
            }
        });
    });
}
function seedUserRoles() {
    return __awaiter(this, void 0, void 0, function () {
        var existingRoles, roleIdByName, records, _i, _a, _b, southAfricanId, roleName, roleId;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, prisma.role.findMany({
                        select: { role_id: true, name: true },
                    })];
                case 1:
                    existingRoles = _c.sent();
                    roleIdByName = new Map(existingRoles.map(function (role) { return [role.name, role.role_id]; }));
                    records = [];
                    for (_i = 0, _a = Object.entries(userRoleMap); _i < _a.length; _i++) {
                        _b = _a[_i], southAfricanId = _b[0], roleName = _b[1];
                        roleId = roleIdByName.get(roleName);
                        if (!roleId) {
                            continue;
                        }
                        records.push({ south_african_id: southAfricanId, role_id: roleId });
                    }
                    if (!(records.length > 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma.userRole.createMany({
                            data: records,
                            skipDuplicates: true,
                        })];
                case 2:
                    _c.sent();
                    _c.label = 3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function seedAccountLinks() {
    return __awaiter(this, void 0, void 0, function () {
        var seededSouthAfricanIds, existing, existingKeys, missing;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    seededSouthAfricanIds = Array.from(new Set(accountLinks.map(function (record) { return record.south_african_id; })));
                    return [4 /*yield*/, prisma.accountLink.findMany({
                            where: {
                                south_african_id: { in: seededSouthAfricanIds },
                            },
                            select: {
                                south_african_id: true,
                                municipal_account_id: true,
                            },
                        })];
                case 1:
                    existing = _a.sent();
                    existingKeys = new Set(existing.map(function (record) { return "".concat(record.south_african_id, ":").concat(record.municipal_account_id); }));
                    missing = accountLinks.filter(function (record) { return !existingKeys.has("".concat(record.south_african_id, ":").concat(record.municipal_account_id)); });
                    if (!(missing.length > 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma.accountLink.createMany({ data: __spreadArray([], missing, true) })];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function seedAuditLogs() {
    return __awaiter(this, void 0, void 0, function () {
        var seededSouthAfricanIds, existing, existingKeys, missing;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    seededSouthAfricanIds = Array.from(new Set(auditLogs.map(function (record) { return record.south_african_id; })));
                    return [4 /*yield*/, prisma.auditLog.findMany({
                            where: {
                                south_african_id: { in: seededSouthAfricanIds },
                                action: "USER_SEEDED",
                            },
                            select: {
                                south_african_id: true,
                                action: true,
                            },
                        })];
                case 1:
                    existing = _a.sent();
                    existingKeys = new Set(existing.map(function (record) { return "".concat(record.south_african_id, ":").concat(record.action); }));
                    missing = auditLogs.filter(function (record) { return !existingKeys.has("".concat(record.south_african_id, ":").concat(record.action)); });
                    if (!(missing.length > 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma.auditLog.createMany({ data: __spreadArray([], missing, true) })];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function main() {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, seedPermissionsAndRoles()];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, seedRolePermissions()];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, seedUsers()];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, seedUserRoles()];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, seedAccountLinks()];
                case 5:
                    _a.sent();
                    return [4 /*yield*/, seedAuditLogs()];
                case 6:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .then(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                console.log("Prisma seed completed successfully.");
                return [2 /*return*/];
        }
    });
}); })
    .catch(function (error) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                console.error("Prisma seed failed:", error);
                process.exit(1);
                return [2 /*return*/];
        }
    });
}); });
