-- CreateTable
CREATE TABLE "work_order" (
    "work_order_id" SERIAL NOT NULL,
    "priority" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "fault_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "worker_id" INTEGER NOT NULL,

    CONSTRAINT "work_order_pkey" PRIMARY KEY ("work_order_id")
);

-- CreateTable
CREATE TABLE "audit_trail" (
    "log_id" SERIAL NOT NULL,
    "action" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "performed_by" TEXT NOT NULL,
    "evidence_docs" TEXT,
    "work_order_id" INTEGER NOT NULL,

    CONSTRAINT "audit_trail_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "quality_approval" (
    "approval_id" SERIAL NOT NULL,
    "decision" TEXT NOT NULL,
    "reason" TEXT,
    "reviewed_by" TEXT NOT NULL,
    "reviewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "work_order_id" INTEGER NOT NULL,

    CONSTRAINT "quality_approval_pkey" PRIMARY KEY ("approval_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quality_approval_work_order_id_key" ON "quality_approval"("work_order_id");

-- AddForeignKey
ALTER TABLE "audit_trail" ADD CONSTRAINT "audit_trail_work_order_id_fkey" FOREIGN KEY ("work_order_id") REFERENCES "work_order"("work_order_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quality_approval" ADD CONSTRAINT "quality_approval_work_order_id_fkey" FOREIGN KEY ("work_order_id") REFERENCES "work_order"("work_order_id") ON DELETE RESTRICT ON UPDATE CASCADE;
