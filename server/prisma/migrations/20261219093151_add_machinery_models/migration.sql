-- CreateEnum
CREATE TYPE "MachineryStatus" AS ENUM ('AVAILABLE', 'ALLOCATED', 'IN_USE', 'MAINTENANCE', 'INACTIVE');

-- CreateTable
CREATE TABLE "MachineryCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MachineryCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Machinery" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "machineCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "registrationNumber" TEXT,
    "capacity" TEXT,
    "specifications" JSONB,
    "hourlyRate" DECIMAL(10,2),
    "acreageRate" DECIMAL(10,2),
    "dailyRate" DECIMAL(10,2),
    "status" "MachineryStatus" NOT NULL DEFAULT 'AVAILABLE',
    "purchaseDate" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Machinery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MachineryCategory_name_key" ON "MachineryCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Machinery_machineCode_key" ON "Machinery"("machineCode");

-- CreateIndex
CREATE UNIQUE INDEX "Machinery_registrationNumber_key" ON "Machinery"("registrationNumber");

-- CreateIndex
CREATE INDEX "Machinery_categoryId_idx" ON "Machinery"("categoryId");

-- CreateIndex
CREATE INDEX "Machinery_status_idx" ON "Machinery"("status");

-- AddForeignKey
ALTER TABLE "Machinery" ADD CONSTRAINT "Machinery_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MachineryCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
