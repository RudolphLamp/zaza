import { Pool } from "pg";
import { prisma } from "../prisma";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for user DB access.");
}

// Compatibility export for Better Auth config; User API handlers use Prisma.
export const pool = new Pool({ connectionString });
export { prisma };
