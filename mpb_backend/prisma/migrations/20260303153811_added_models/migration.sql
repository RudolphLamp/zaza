/*
  Warnings:

  - You are about to drop the column `worker_id` on the `work_order` table. All the data in the column will be lost.
  - Made the column `evidence_docs` on table `audit_trail` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `group_id` to the `work_order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "audit_trail" ALTER COLUMN "evidence_docs" SET NOT NULL;

-- AlterTable
ALTER TABLE "work_order" DROP COLUMN "worker_id",
ADD COLUMN     "group_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "fault_categories" (
    "parent_category" TEXT NOT NULL,
    "subcategory_name" TEXT NOT NULL,
    "department_assigned" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "default_priority" TEXT NOT NULL,
    "active_status" BOOLEAN NOT NULL DEFAULT true,
    "estimated_resolution_time" INTEGER NOT NULL,

    CONSTRAINT "fault_categories_pkey" PRIMARY KEY ("subcategory_name")
);

-- CreateTable
CREATE TABLE "faults" (
    "fault_id" SERIAL NOT NULL,
    "resolved_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "location" TEXT NOT NULL,

    CONSTRAINT "faults_pkey" PRIMARY KEY ("fault_id")
);

-- CreateTable
CREATE TABLE "work_group" (
    "work_order_id" INTEGER NOT NULL,
    "group_id" SERIAL NOT NULL,
    "on_site" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "work_group_pkey" PRIMARY KEY ("group_id")
);

-- CreateTable
CREATE TABLE "group_members" (
    "sa_id_number" TEXT NOT NULL,
    "group_role" TEXT NOT NULL,
    "availability" BOOLEAN NOT NULL DEFAULT true,
    "group_id" INTEGER NOT NULL,
    "skill_type" TEXT NOT NULL,

    CONSTRAINT "group_members_pkey" PRIMARY KEY ("sa_id_number")
);

-- AddForeignKey
ALTER TABLE "work_order" ADD CONSTRAINT "work_order_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "work_group"("group_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "work_group"("group_id") ON DELETE RESTRICT ON UPDATE CASCADE;
