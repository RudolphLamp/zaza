-- CreateTable
CREATE TABLE "Fault" (
    "fault_id" SERIAL NOT NULL,
    "refNum" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "description" TEXT,
    "requires_field_work" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "resolved_at" TIMESTAMP(3),
    "user_id" INTEGER NOT NULL,
    "assigned_to" INTEGER,
    "category_id" INTEGER NOT NULL,
    "address_id" INTEGER,
    "gps_id" INTEGER,

    CONSTRAINT "Fault_pkey" PRIMARY KEY ("fault_id")
);

-- CreateTable
CREATE TABLE "Fault_Categories" (
    "category_id" SERIAL NOT NULL,
    "parent_category" TEXT NOT NULL,
    "subcategory_name" TEXT NOT NULL,
    "description" TEXT,
    "default_priority" TEXT NOT NULL,
    "department_assigned" TEXT NOT NULL,
    "estimated_resolution_time" INTEGER NOT NULL,
    "active_status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Fault_Categories_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "Fault_Images" (
    "image_id" SERIAL NOT NULL,
    "image_url" TEXT NOT NULL,
    "image_type" TEXT NOT NULL,
    "uploaded_by" TEXT NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fault_id" INTEGER NOT NULL,

    CONSTRAINT "Fault_Images_pkey" PRIMARY KEY ("image_id")
);

-- CreateTable
CREATE TABLE "Addresses" (
    "address_id" SERIAL NOT NULL,
    "street" TEXT NOT NULL,
    "suburb" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,

    CONSTRAINT "Addresses_pkey" PRIMARY KEY ("address_id")
);

-- CreateTable
CREATE TABLE "Fault_Status_History" (
    "history_id" SERIAL NOT NULL,
    "old_status" TEXT NOT NULL,
    "new_status" TEXT NOT NULL,
    "changed_by" TEXT NOT NULL,
    "notes" TEXT,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fault_id" INTEGER NOT NULL,

    CONSTRAINT "Fault_Status_History_pkey" PRIMARY KEY ("history_id")
);

-- CreateTable
CREATE TABLE "GPS_Location" (
    "gps_id" SERIAL NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GPS_Location_pkey" PRIMARY KEY ("gps_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Fault_refNum_key" ON "Fault"("refNum");

-- AddForeignKey
ALTER TABLE "Fault" ADD CONSTRAINT "Fault_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Fault_Categories"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fault" ADD CONSTRAINT "Fault_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "Addresses"("address_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fault" ADD CONSTRAINT "Fault_gps_id_fkey" FOREIGN KEY ("gps_id") REFERENCES "GPS_Location"("gps_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fault_Images" ADD CONSTRAINT "Fault_Images_fault_id_fkey" FOREIGN KEY ("fault_id") REFERENCES "Fault"("fault_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fault_Status_History" ADD CONSTRAINT "Fault_Status_History_fault_id_fkey" FOREIGN KEY ("fault_id") REFERENCES "Fault"("fault_id") ON DELETE RESTRICT ON UPDATE CASCADE;
