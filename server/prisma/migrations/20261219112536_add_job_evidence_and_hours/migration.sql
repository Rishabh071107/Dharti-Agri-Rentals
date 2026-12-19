-- CreateEnum
CREATE TYPE "EvidenceType" AS ENUM ('BEFORE', 'AFTER', 'COMPLETION');

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "actualWorkingHours" DECIMAL(10,2);

-- CreateTable
CREATE TABLE "JobEvidence" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "evidenceType" "EvidenceType" NOT NULL DEFAULT 'COMPLETION',
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "notes" TEXT,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JobEvidence_jobId_idx" ON "JobEvidence"("jobId");

-- AddForeignKey
ALTER TABLE "JobEvidence" ADD CONSTRAINT "JobEvidence_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobEvidence" ADD CONSTRAINT "JobEvidence_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
