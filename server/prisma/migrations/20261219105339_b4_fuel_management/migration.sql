-- CreateTable
CREATE TABLE "FuelRecord" (
    "id" TEXT NOT NULL,
    "machineryId" TEXT NOT NULL,
    "machineryNameSnapshot" TEXT NOT NULL,
    "machineCodeSnapshot" TEXT,
    "jobId" TEXT,
    "jobNumberSnapshot" TEXT,
    "quantityLitres" DECIMAL(10,2) NOT NULL,
    "pricePerLitre" DECIMAL(10,2) NOT NULL,
    "totalCost" DECIMAL(12,2) NOT NULL,
    "fuelDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "supplier" TEXT,
    "meterReading" DECIMAL(10,2),
    "recordedById" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FuelRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FuelRecord_machineryId_idx" ON "FuelRecord"("machineryId");

-- CreateIndex
CREATE INDEX "FuelRecord_jobId_idx" ON "FuelRecord"("jobId");

-- CreateIndex
CREATE INDEX "FuelRecord_fuelDate_idx" ON "FuelRecord"("fuelDate");

-- CreateIndex
CREATE INDEX "FuelRecord_recordedById_idx" ON "FuelRecord"("recordedById");

-- AddForeignKey
ALTER TABLE "FuelRecord" ADD CONSTRAINT "FuelRecord_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
