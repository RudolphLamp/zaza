/*
  Warnings:

  - The primary key for the `fault_categories` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `work_order_id` on the `work_group` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "fault_categories" DROP CONSTRAINT "fault_categories_pkey",
ADD CONSTRAINT "fault_categories_pkey" PRIMARY KEY ("parent_category", "subcategory_name");

-- AlterTable
ALTER TABLE "faults" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "work_group" DROP COLUMN "work_order_id";
