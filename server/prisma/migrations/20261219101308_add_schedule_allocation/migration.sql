-- CreateEnum
CREATE TYPE "AllocationStatus" AS ENUM ('ACTIVE', 'CANCELLED', 'COMPLETED');

-- CreateTable
CREATE TABLE "ScheduleAllocation" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "machineryId" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "scheduledStart" TIMESTAMP(3) NOT NULL,
    "scheduledEnd" TIMESTAMP(3) NOT NULL,
    "bufferMinutes" INTEGER NOT NULL DEFAULT 30,
    "estimatedTravelMinutes" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "status" "AllocationStatus" NOT NULL DEFAULT 'ACTIVE',
    "approvedById" TEXT NOT NULL,
    "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduleAllocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScheduleAllocation_bookingId_key" ON "ScheduleAllocation"("bookingId");

-- CreateIndex
CREATE INDEX "ScheduleAllocation_machineryId_scheduledStart_scheduledEnd_idx" ON "ScheduleAllocation"("machineryId", "scheduledStart", "scheduledEnd");

-- CreateIndex
CREATE INDEX "ScheduleAllocation_operatorId_scheduledStart_scheduledEnd_idx" ON "ScheduleAllocation"("operatorId", "scheduledStart", "scheduledEnd");

-- CreateIndex
CREATE INDEX "ScheduleAllocation_status_idx" ON "ScheduleAllocation"("status");

-- AddForeignKey
ALTER TABLE "ScheduleAllocation" ADD CONSTRAINT "ScheduleAllocation_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleAllocation" ADD CONSTRAINT "ScheduleAllocation_machineryId_fkey" FOREIGN KEY ("machineryId") REFERENCES "Machinery"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleAllocation" ADD CONSTRAINT "ScheduleAllocation_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "OperatorProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleAllocation" ADD CONSTRAINT "ScheduleAllocation_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
