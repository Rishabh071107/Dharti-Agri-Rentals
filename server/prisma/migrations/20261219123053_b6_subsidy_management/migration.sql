-- CreateEnum
CREATE TYPE "SubsidyStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'RECEIVED');

-- CreateTable
CREATE TABLE "SubsidyApplication" (
    "id" TEXT NOT NULL,
    "applicationNumber" TEXT NOT NULL,
    "externalReference" TEXT,
    "farmerId" TEXT,
    "farmerNameSnapshot" TEXT,
    "invoiceId" TEXT,
    "machineryId" TEXT,
    "machineryNameSnapshot" TEXT,
    "schemeName" TEXT NOT NULL,
    "eligibleCost" DECIMAL(12,2) NOT NULL,
    "subsidyPercentage" DECIMAL(5,2),
    "appliedAmount" DECIMAL(12,2) NOT NULL,
    "approvedAmount" DECIMAL(12,2),
    "receivedAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "applicationDate" TIMESTAMP(3),
    "approvalDate" TIMESTAMP(3),
    "receivedDate" TIMESTAMP(3),
    "status" "SubsidyStatus" NOT NULL DEFAULT 'DRAFT',
    "documents" JSONB,
    "remarks" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubsidyApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubsidyApplication_applicationNumber_key" ON "SubsidyApplication"("applicationNumber");

-- CreateIndex
CREATE INDEX "SubsidyApplication_machineryId_idx" ON "SubsidyApplication"("machineryId");

-- CreateIndex
CREATE INDEX "SubsidyApplication_farmerId_idx" ON "SubsidyApplication"("farmerId");

-- CreateIndex
CREATE INDEX "SubsidyApplication_invoiceId_idx" ON "SubsidyApplication"("invoiceId");

-- CreateIndex
CREATE INDEX "SubsidyApplication_status_idx" ON "SubsidyApplication"("status");

-- AddForeignKey
ALTER TABLE "SubsidyApplication" ADD CONSTRAINT "SubsidyApplication_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubsidyApplication" ADD CONSTRAINT "SubsidyApplication_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
