-- CreateEnum
CREATE TYPE "AreaUnit" AS ENUM ('ACRE', 'HECTARE', 'CENT', 'SQ_METER', 'BIGHA');

-- CreateTable
CREATE TABLE "FarmerField" (
    "id" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "fieldName" TEXT NOT NULL,
    "area" DECIMAL(10,2) NOT NULL,
    "areaUnit" "AreaUnit" NOT NULL DEFAULT 'ACRE',
    "village" TEXT NOT NULL,
    "locationDescription" TEXT NOT NULL,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FarmerField_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FarmerField_farmerId_idx" ON "FarmerField"("farmerId");

-- CreateIndex
CREATE INDEX "FarmerField_village_idx" ON "FarmerField"("village");

-- CreateIndex
CREATE INDEX "FarmerField_isActive_idx" ON "FarmerField"("isActive");

-- AddForeignKey
ALTER TABLE "FarmerField" ADD CONSTRAINT "FarmerField_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "FarmerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
