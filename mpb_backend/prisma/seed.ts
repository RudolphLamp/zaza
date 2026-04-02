import path from "node:path";
import { config as loadEnv } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generatedPrisma/client";

import { seedPermissionsAndRoles, seedRolePermissions,seedUsers, seedUserRoles, seedMunicipalAccounts, seedAccountLinks, seedAuditLogs } from "./data/usersData";
// import { } from "./data/accountsData";
// import { } from "./data/servicesData";
// import { } from "./data/dispatchData";
import { seedEquipmentCategories } from "./data/fieldopsData";

loadEnv({ path: path.resolve(process.cwd(), "../.env") });
loadEnv();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run Prisma seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  //users
  await seedPermissionsAndRoles(prisma);
  await seedRolePermissions(prisma);
  await seedUsers(prisma);
  await seedUserRoles(prisma);
  await seedMunicipalAccounts(prisma);
  await seedAccountLinks(prisma);
  await seedAuditLogs(prisma);

  //accounts


  //services


  //dispatch


  //fieldops
  await seedEquipmentCategories(prisma);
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
