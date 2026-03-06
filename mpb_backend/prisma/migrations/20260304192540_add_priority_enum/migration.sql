/*
  Warnings:

  - The `status` column on the `work_order` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `department_assigned` on the `fault_categories` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `priority` on the `work_order` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('low', 'medium', 'high', 'critical');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('pending', 'inProgress', 'qualityReview', 'resolved');

-- CreateEnum
CREATE TYPE "Department" AS ENUM ('electrical', 'plumbing', 'structural', 'general');

-- AlterTable
ALTER TABLE "fault_categories" DROP COLUMN "department_assigned",
ADD COLUMN     "department_assigned" "Department" NOT NULL;

-- AlterTable
ALTER TABLE "work_order" DROP COLUMN "priority",
ADD COLUMN     "priority" "Priority" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "Status" NOT NULL DEFAULT 'pending';
