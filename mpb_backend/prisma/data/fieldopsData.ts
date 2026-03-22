// This file will be used for the creation of data that the fielops team needs for their tables in the database
// It will be imported into the seed.ts file where the actually seeding (populating the database) will take place via function calls

import { PrismaClient } from "../../src/generatedPrisma/client";

//creating data records
const equipmentCategories = [
  { category_name: "Power Tools" },
  { category_name: "Hand Tools" },
  { category_name: "Safety Equipment" },
  { category_name: "Electrical Equipment" },
] as const;

const equipmentItems = [
  { equip_name: "Angle Grinder", equip_category_id: 1 },
  { equip_name: "Power Drill", equip_category_id: 1 },
  { equip_name: "Spanner Set", equip_category_id: 2 },
  { equip_name: "Pipe Wrench", equip_category_id: 2 },
  { equip_name: "Safety Helmet", equip_category_id: 3 },
  { equip_name: "High-Vis Vest", equip_category_id: 3 },
  { equip_name: "Voltage Tester", equip_category_id: 4 },
] as const;


//populating tables with data records
export async function seedEquipmentCategories(prisma: PrismaClient) {
  for (const category of equipmentCategories) {
    await prisma.equipment_category.upsert({
      where: { category_name: category.category_name },
      update: {},
      create: category,
    });
  }
}

//TODO: Complete for equipment items
