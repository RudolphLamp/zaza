import bcrypt from "bcrypt";
import { PrismaClient } from "../../src/generatedPrisma/client";

const permissions = [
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
    description:
      "Ability to create/assign/dispatch work orders to field staff",
  },
  {
    permission_name: "manage_users",
    description: "System-wide user and role management",
  },
] as const;

const roles = [
  {
    name: "Resident",
    description:
      "Citizen portal user: manages profile, links accounts, reports faults",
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
] as const;

const rolePermissionMatrix: Record<string, string[]> = {
  Resident: ["view_profile", "edit_profile", "link_account", "report_fault"],
  Worker: ["view_profile", "view_assigned_tasks", "update_task_status"],
  Artisan: ["view_profile", "dispatch_artisan", "report_fault"],
  Admin: ["manage_users", "view_profile"],
};

const users = [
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
] as const;

const userRoleMap: Record<string, string> = {
  "9001015001081": "Resident",
  "8505205123085": "Worker",
  "7811125001089": "Artisan",
  "9503155001084": "Admin",
};

const accountLinks = [
  { south_african_id: "9001015001081", municipal_account_id: 1, is_active: true },
  { south_african_id: "9001015001081", municipal_account_id: 2, is_active: true },
] as const;

const auditLogs = [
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
  { 
    south_african_id: "9001015001081", 
    action: "USER_REGISTERED", 
    details: { 
      ip: "::ffff:127.0.0.1", 
      email: "sarah.m@email.co.za", 
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0" 
    } 
  },
  {
    south_african_id: "9001015001081",
    action: "ACCOUNT_LINKED",
    details: { description: "Linked municipal account #1", device: "System", status: "success" }
  },
  {
    south_african_id: "9001015001081",
    action: "PROFILE_UPDATE",
    details: { description: "Updated phone number to 0821234567", device: "iPhone 17", status: "success" }
  },
  {
    south_african_id: "9001015001081",
    action: "PASSWORD_CHANGE",
    details: { description: "Password successfully updated", device: "Chrome/Windows 10", status: "success" }
  },
  { 
    south_african_id: "9001015001081", 
    action: "USER_LOGIN_VIA_OTP", 
    details: { 
      ip: "::ffff:127.0.0.1", 
      email: "sarah.m@email.co.za", 
      roles: ["Resident"], 
      purpose: "LOGIN", 
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) Safari/605.1.15" 
    } 
  },
] as const;

export async function seedPermissionsAndRoles(prisma: PrismaClient) {
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { permission_name: permission.permission_name },
      update: {},
      create: permission,
    });
  }

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }
}

export async function seedRolePermissions(prisma: PrismaClient) {
  const existingRoles = await prisma.role.findMany({
    select: { role_id: true, name: true },
  });
  const existingPermissions = await prisma.permission.findMany({
    select: { permission_id: true, permission_name: true },
  });

  const roleIdByName = new Map(existingRoles.map((role) => [role.name, role.role_id]));
  const permissionIdByName = new Map(
    existingPermissions.map((permission) => [permission.permission_name, permission.permission_id])
  );

  const records: Array<{ role_id: number; permission_id: number }> = [];

  for (const [roleName, permissionNames] of Object.entries(rolePermissionMatrix)) {
    const roleId = roleIdByName.get(roleName);
    if (!roleId) {
      continue;
    }

    for (const permissionName of permissionNames) {
      const permissionId = permissionIdByName.get(permissionName);
      if (!permissionId) {
        continue;
      }
      records.push({ role_id: roleId, permission_id: permissionId });
    }
  }

  if (records.length > 0) {
    await prisma.rolePermission.createMany({
      data: records,
      skipDuplicates: true,
    });
  }
}

export async function seedUsers(prisma: PrismaClient) {
  for (const user of users) {
    const password_hash = await bcrypt.hash("StrongP@ss1", 10);

    await prisma.user.upsert({
      where: { south_african_id: user.south_african_id },
      update: {},
      create: {
        ...user,
        password_hash,
      },
    });
  }
}

export async function seedUserRoles(prisma: PrismaClient) {
  const existingRoles = await prisma.role.findMany({
    select: { role_id: true, name: true },
  });

  const roleIdByName = new Map(existingRoles.map((role) => [role.name, role.role_id]));
  const records: Array<{ south_african_id: string; role_id: number }> = [];

  for (const [southAfricanId, roleName] of Object.entries(userRoleMap)) {
    const roleId = roleIdByName.get(roleName);
    if (!roleId) {
      continue;
    }

    records.push({ south_african_id: southAfricanId, role_id: roleId });
  }

  if (records.length > 0) {
    await prisma.userRole.createMany({
      data: records,
      skipDuplicates: true,
    });
  }
}

export async function seedAccountLinks(prisma: PrismaClient) {
  const seededSouthAfricanIds = Array.from(
    new Set(accountLinks.map((record) => record.south_african_id))
  );

  const existing = await prisma.accountLink.findMany({
    where: {
      south_african_id: { in: seededSouthAfricanIds },
    },
    select: {
      south_african_id: true,
      municipal_account_id: true,
    },
  });

  const existingKeys = new Set(
    existing.map(
      (record) => `${record.south_african_id}:${record.municipal_account_id}`
    )
  );

  const missing = accountLinks.filter(
    (record) => !existingKeys.has(`${record.south_african_id}:${record.municipal_account_id}`)
  );

  if (missing.length > 0) {
    await prisma.accountLink.createMany({ data: [...missing] });
  }
}

export async function seedAuditLogs(prisma: PrismaClient) {
  const seededSouthAfricanIds = Array.from(
    new Set(auditLogs.map((record) => record.south_african_id))
  );

  const existing = await prisma.auditLog.findMany({
    where: {
      south_african_id: { in: seededSouthAfricanIds },
      action: "USER_SEEDED",
    },
    select: {
      south_african_id: true,
      action: true,
    },
  });

  const existingKeys = new Set(
    existing.map((record) => `${record.south_african_id}:${record.action}`)
  );

  const missing = auditLogs.filter(
    (record) => !existingKeys.has(`${record.south_african_id}:${record.action}`)
  );

  if (missing.length > 0) {
    await prisma.auditLog.createMany({ data: [...missing] });
  }
}