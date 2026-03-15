import path from "node:path";
import { config as loadEnv } from "dotenv";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generatedPrisma/client";

loadEnv({ path: path.resolve(process.cwd(), "../.env") });
loadEnv();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run Prisma seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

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
  {
    south_african_id: "9201015001082",
    first_name: "Lerato",
    last_name: "Molefe",
    email: "lerato.m@email.co.za",
    home_address: "78 Baobab Street, Centurion",
    phone_number: "0839876543",
    status: "active",
  },
  {
    south_african_id: "8809235001082",
    first_name: "Sipho",
    last_name: "Nkosi",
    email: "sipho.n@pretoria.gov.za",
    home_address: "21 Protea Ave, Mamelodi",
    phone_number: "0765432109",
    status: "active",
  },
  {
    south_african_id: "8101155001083",
    first_name: "David",
    last_name: "Naidoo",
    email: "david.n@pretoria.gov.za",
    home_address: "55 Weaver Road, Irene",
    phone_number: "0824445555",
    status: "active",
  },
  {
    south_african_id: "9204125001087",
    first_name: "Thandi",
    last_name: "Zulu",
    email: "thandi.z@pretoria.gov.za",
    home_address: "34 Acacia Street, Centurion",
    phone_number: "0798765432",
    status: "active",
  },
  {
    south_african_id: "8809235001088",
    first_name: "Sipho",
    last_name: "Mani",
    email: "sipho.m@email.co.za",
    home_address: "21 Protea Ave, Mamelodi",
    phone_number: "0765432109",
    status: "active",
  },
  {
    south_african_id: "8809235004397",
    first_name: "Karen",
    last_name: "Vespa",
    email: "karen.v@email.co.za",
    home_address: "60 Protea Ave, Mamelodi",
    phone_number: "0765426109",
    status: "active",
  },
] as const;

const userRoleMap: Record<string, string> = {
  "9001015001081": "Resident",
  "8505205123085": "Worker",
  "7811125001089": "Artisan",
  "9503155001084": "Admin",
  "9201015001082": "Resident",
  "8809235001082": "Worker",
  "8101155001083": "Artisan",
  "9204125001087": "Worker",
  "8809235001088": "Resident",
  "8809235004397": "Resident",
};

const faultCategories = [ // This is just sample data for potential fault categories and subcategories. Adjust as needed.
  {
    parent_category: "Water",
    subcategory_name: "Burst Pipe",
    description: "Major water leak or burst pipe",
    default_priority: "High",
    department_assigned: "Water & Sanitation",
    estimated_resolution_time: 24,
    active_status: true, 
  },
  {
    parent_category: "Electricity",
    subcategory_name: "Power Outage",
    description: "No electricity in the area",
    default_priority: "High",
    department_assigned: "Energy",
    estimated_resolution_time: 12,
    active_status: true, 
  },
  {
    parent_category: "Sanitation",
    subcategory_name: "Blocked Sewer",
    description: "Sewer blockage causing overflow",
    default_priority: "Medium",
    department_assigned: "Water & Sanitation",
    estimated_resolution_time: 48,
    active_status: true, 
  },
  {
    parent_category: "Roads",
    subcategory_name: "Pothole",
    description: "Pothole causing traffic disruption",
    default_priority: "Low",
    department_assigned: "Roads & Transport",
    estimated_resolution_time: 72,
    active_status: true, 
  },
] as const;

const faults = [ // Sample fault reports to seed the database with. Adjust as needed.
  {
    refNum: "FLT-WAT-001",
    priority: "High",
    status: "pending",
    description: "Water leaking from burst pipe on Main Street",
    requires_field_work: true,
    user_id: 1, // Assuming this references the user with south_african_id "9001015001081"
    category_id: 1, // Assuming this references the "Burst Pipe" subcategory
  },
  {
    refNum: "FLT-WAT-002",
    priority: "High",
    status: "inProgress",
    description: "Burst pipe causing water flooding on Main Street",
    requires_field_work: true,
    user_id: 4, // Assuming this references the user with south_african_id "9001015001081"
    category_id: 1, // Assuming this references the "Burst Pipe" subcategory
  },
  {
    refNum: "FLT-WAT-003",
    priority: "Medium",
    status: "pending",
    description: "Crack in pipe causing water leak on Pretorius Street",
    requires_field_work: true,
    user_id: 3, // Assuming this references the user with south_african_id "9001015001081"
    category_id: 1, // Assuming this references the "Burst Pipe" subcategory
  },
  {
    refNum: "FLT-WAT-004",
    priority: "Low",
    status: "pending",
    description: "Low water pressure on Main Street, possible minor leak",
    requires_field_work: true,
    user_id: 2, // Assuming this references the user with south_african_id "9001015001081"
    category_id: 1, // Assuming this references the "Burst Pipe" subcategory
  },
  {
    refNum: "FLT-ELE-001",
    priority: "High",
    status: "inProgress",
    description: "Street-wide power outage in Silver Lakes neighborhood",
    requires_field_work: true,
    user_id: 2, 
    category_id: 2,
  },
  {
    refNum: "FLT-ELE-002",
    priority: "High",
    status: "inProgress",
    description: "Street-wide power outage in Hatfield neighborhood",
    requires_field_work: true,
    user_id: 1, 
    category_id: 2,
  },
  {
    refNum: "FLT-ELE-003",
    priority: "Medium",
    status: "pending",
    description: "Line outage on Duxbury Road",
    requires_field_work: true,
    user_id: 3, 
    category_id: 2,
  },
  {
    refNum: "FLT-ROD-001",
    priority: "Low",
    status: "pending",
    description: "Pothole on Burnett Street causing traffic issues",
    requires_field_work: true,
    user_id: 3, 
    category_id: 4,
  },
  {
    refNum: "FLT-ROD-002",
    priority: "High",
    status: "inProgress",
    description: "Cave-in on Burnett Street causing road closure",
    requires_field_work: true,
    user_id: 1, 
    category_id: 4,
  },
  {
    refNum: "FLT-ROD-003",
    priority: "Low",
    status: "inProgress",
    description: "Road markings faded on Burnett Street, needs repainting",
    requires_field_work: true,
    user_id: 4, 
    category_id: 4,
  },
  {
    refNum: "FLT-SAN-001",
    priority: "High",
    status: "inProgress",
    description: "Sewer overflow on Protea Ave, needs urgent attention",
    requires_field_work: true,
    user_id: 4, 
    category_id: 3,
  },
   {
    refNum: "FLT-SAN-002",
    priority: "High",
    status: "pending",
    description: "Sewer overflow on Burnett, needs urgent attention",
    requires_field_work: true,
    user_id: 2, 
    category_id: 3,
  },
   {
    refNum: "FLT-SAN-003",
    priority: "High",
    status: "inProgress",
    description: "Sewer overflow on Lunnon, needs urgent attention",
    requires_field_work: true,
    user_id: 1, 
    category_id: 3,
  },
] as const;

const accountLinks = [
  { south_african_id: "9001015001081", municipal_account_id: 1, is_active: true },
  { south_african_id: "9201015001082", municipal_account_id: 2, is_active: true },
  { south_african_id: "8809235001088", municipal_account_id: 3, is_active: true },
  { south_african_id: "8809235004397", municipal_account_id: 4, is_active: true },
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
  { south_african_id: "9204125001087", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo resident 2" } 
  },
  { south_african_id: "8809235001082", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo worker 2" } 
  },
  { south_african_id: "8101155001083", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo artisan 2" } 
  },
  { south_african_id: "9204125001087", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo worker 3" } 
  },
  { south_african_id: "8809235001088", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo resident 3" } 
  },
   { south_african_id: "8809235004397", 
    action: "USER_SEEDED", 
    details: { note: "Seeded demo resident 4" } 
  },

] as const;

async function seedPermissionsAndRoles() {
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

async function seedRolePermissions() {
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

async function seedUsers() {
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

async function seedUserRoles() {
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

async function seedAccountLinks() {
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

async function seedAuditLogs() {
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

async function seedFaultCategories() { //Function to seed fault categories

  for (const category of faultCategories) {
    //Using "findFirst" to check if a category with the same parent_category and subcategory_name already exists in the database. This ensures that we don't create duplicate categories if the seed script is run multiple times.
    const exists = await prisma.fault_Categories.findFirst({
      where: {
        parent_category: category.parent_category,
        subcategory_name: category.subcategory_name,
      },
    });

    if (!exists){

      await prisma.fault_Categories.create({ //If the category doesn't exist, we create it using the "create" method of the Prisma client. We pass the category data to the "data" property of the create method.
        data: category,
      });

    }

  }

}

async function seedFaults() { //Function to seed faults

  for (const fault of faults){

    await prisma.fault.upsert({ //Using "upsert" to either create a new fault or update an existing one based on the unique "refNUM" field. This ensures that we don't create duplicate faults if the seed script is run multiple times.
      where: { refNum: fault.refNum},
      update: {},
      create: fault,
    });
  }

}

async function main() {
  await seedPermissionsAndRoles();
  await seedRolePermissions();
  await seedUsers();
  await seedUserRoles();
  await seedAccountLinks();
  await seedAuditLogs();
  //Seeding fault categories and faults
  await seedFaultCategories();
  await seedFaults();
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Prisma seed completed successfully.");
  })
  .catch(async (error) => {
    await prisma.$disconnect();
    console.error("Prisma seed failed:", error);
    process.exit(1);
  });
