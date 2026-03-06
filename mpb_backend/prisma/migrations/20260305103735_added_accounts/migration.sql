-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'RESOLVED');

-- CreateTable
CREATE TABLE "payments" (
    "payment_id" SERIAL NOT NULL,
    "account_id" INTEGER NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "payment_date" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "payment_method" VARCHAR(50),
    "status" VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
    "receipt_number" SERIAL NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "municipal_accounts" (
    "account_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "property_address" VARCHAR(255) NOT NULL,
    "account_number" VARCHAR(50) NOT NULL,
    "water_due" DECIMAL(10,2) DEFAULT 0.00,
    "electricity_due" DECIMAL(10,2) DEFAULT 0.00,
    "rates_taxes_due" DECIMAL(10,2) DEFAULT 0.00,
    "arrears" DECIMAL(10,2) DEFAULT 0.00,
    "interest" DECIMAL(10,2) DEFAULT 0.00,
    "adjustments" DECIMAL(10,2) DEFAULT 0.00,
    "balance" DECIMAL(10,2) DEFAULT 0.00,
    "due_date" DATE,
    "last_payment_date" DATE,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "municipal_accounts_pkey" PRIMARY KEY ("account_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" SERIAL NOT NULL,
    "first_name" VARCHAR(50) NOT NULL,
    "last_name" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20),
    "password_hash" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "billing_disputes" (
    "dispute_id" SERIAL NOT NULL,
    "account_id" INTEGER NOT NULL,
    "month" DATE NOT NULL,
    "reason" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "status" VARCHAR(20) DEFAULT 'SUBMITTED',
    "submitted_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_disputes_pkey" PRIMARY KEY ("dispute_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payments_receipt_number_key" ON "payments"("receipt_number");

-- CreateIndex
CREATE UNIQUE INDEX "municipal_accounts_account_number_key" ON "municipal_accounts"("account_number");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "municipal_accounts"("account_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "municipal_accounts" ADD CONSTRAINT "municipal_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "billing_disputes" ADD CONSTRAINT "billing_disputes_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "municipal_accounts"("account_id") ON DELETE CASCADE ON UPDATE NO ACTION;
