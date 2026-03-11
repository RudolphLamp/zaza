-- CreateTable
CREATE TABLE "vehicles" (
    "vehicle_reg" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "colour" TEXT[],

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("vehicle_reg")
);

-- CreateTable
CREATE TABLE "assigned_vehicles" (
    "group_id" INTEGER NOT NULL,
    "vehicle_reg" TEXT NOT NULL,

    CONSTRAINT "assigned_vehicles_pkey" PRIMARY KEY ("group_id","vehicle_reg")
);

-- CreateTable
CREATE TABLE "equipment" (
    "equip_id" SERIAL NOT NULL,
    "equip_name" TEXT NOT NULL,
    "equip_category_id" INTEGER NOT NULL,

    CONSTRAINT "equipment_pkey" PRIMARY KEY ("equip_id")
);

-- CreateTable
CREATE TABLE "equipment_categories" (
    "equip_category_id" SERIAL NOT NULL,
    "category_name" TEXT NOT NULL,

    CONSTRAINT "equipment_categories_pkey" PRIMARY KEY ("equip_category_id")
);

-- CreateTable
CREATE TABLE "assigned_equipment" (
    "group_id" INTEGER NOT NULL,
    "equip_id" INTEGER NOT NULL,

    CONSTRAINT "assigned_equipment_pkey" PRIMARY KEY ("group_id","equip_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assigned_vehicles_vehicle_reg_key" ON "assigned_vehicles"("vehicle_reg");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_categories_category_name_key" ON "equipment_categories"("category_name");

-- CreateIndex
CREATE UNIQUE INDEX "assigned_equipment_equip_id_key" ON "assigned_equipment"("equip_id");

-- AddForeignKey
ALTER TABLE "assigned_vehicles" ADD CONSTRAINT "assigned_vehicles_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "work_group"("group_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assigned_vehicles" ADD CONSTRAINT "assigned_vehicles_vehicle_reg_fkey" FOREIGN KEY ("vehicle_reg") REFERENCES "vehicles"("vehicle_reg") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_equip_category_id_fkey" FOREIGN KEY ("equip_category_id") REFERENCES "equipment_categories"("equip_category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assigned_equipment" ADD CONSTRAINT "assigned_equipment_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "work_group"("group_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assigned_equipment" ADD CONSTRAINT "assigned_equipment_equip_id_fkey" FOREIGN KEY ("equip_id") REFERENCES "equipment"("equip_id") ON DELETE RESTRICT ON UPDATE CASCADE;
