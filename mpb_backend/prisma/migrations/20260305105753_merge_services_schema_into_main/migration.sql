/*
  Warnings:

  - The primary key for the `fault_categories` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `location` on the `faults` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `faults` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[refNum]` on the table `faults` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `department_assigned` on the `fault_categories` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `category_id` to the `faults` table without a default value. This is not possible if the table is not empty.
  - Added the required column `priority` to the `faults` table without a default value. This is not possible if the table is not empty.
  - Added the required column `refNum` to the `faults` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "fault_categories" DROP CONSTRAINT "fault_categories_pkey",
ADD COLUMN     "category_id" SERIAL NOT NULL,
ALTER COLUMN "description" DROP NOT NULL,
DROP COLUMN "department_assigned",
ADD COLUMN     "department_assigned" TEXT NOT NULL,
ADD CONSTRAINT "fault_categories_pkey" PRIMARY KEY ("category_id");

-- AlterTable
ALTER TABLE "faults" DROP COLUMN "location",
DROP COLUMN "title",
ADD COLUMN     "address_id" INTEGER,
ADD COLUMN     "assigned_to" INTEGER,
ADD COLUMN     "category_id" INTEGER NOT NULL,
ADD COLUMN     "gps_id" INTEGER,
ADD COLUMN     "priority" TEXT NOT NULL,
ADD COLUMN     "refNum" TEXT NOT NULL,
ADD COLUMN     "requires_field_work" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "status" DROP DEFAULT;

-- DropEnum
DROP TYPE "Department";

-- CreateTable
CREATE TABLE "fault_images" (
    "image_id" SERIAL NOT NULL,
    "image_url" TEXT NOT NULL,
    "image_type" TEXT NOT NULL,
    "uploaded_by" TEXT NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fault_id" INTEGER NOT NULL,

    CONSTRAINT "fault_images_pkey" PRIMARY KEY ("image_id")
);

-- CreateTable
CREATE TABLE "addresses" (
    "address_id" SERIAL NOT NULL,
    "street" TEXT NOT NULL,
    "suburb" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("address_id")
);

-- CreateTable
CREATE TABLE "fault_status_history" (
    "history_id" SERIAL NOT NULL,
    "old_status" TEXT NOT NULL,
    "new_status" TEXT NOT NULL,
    "changed_by" TEXT NOT NULL,
    "notes" TEXT,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fault_id" INTEGER NOT NULL,

    CONSTRAINT "fault_status_history_pkey" PRIMARY KEY ("history_id")
);

-- CreateTable
CREATE TABLE "gps_location" (
    "gps_id" SERIAL NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gps_location_pkey" PRIMARY KEY ("gps_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faults_refNum_key" ON "faults"("refNum");

-- AddForeignKey
ALTER TABLE "faults" ADD CONSTRAINT "faults_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "fault_categories"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faults" ADD CONSTRAINT "faults_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "addresses"("address_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faults" ADD CONSTRAINT "faults_gps_id_fkey" FOREIGN KEY ("gps_id") REFERENCES "gps_location"("gps_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fault_images" ADD CONSTRAINT "fault_images_fault_id_fkey" FOREIGN KEY ("fault_id") REFERENCES "faults"("fault_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fault_status_history" ADD CONSTRAINT "fault_status_history_fault_id_fkey" FOREIGN KEY ("fault_id") REFERENCES "faults"("fault_id") ON DELETE RESTRICT ON UPDATE CASCADE;
