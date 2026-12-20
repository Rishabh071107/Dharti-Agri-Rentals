-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarUrl" TEXT,
ADD COLUMN     "lastLoginAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "BusinessSettings" (
    "id" TEXT NOT NULL,
    "singletonKey" TEXT NOT NULL DEFAULT 'DEFAULT',
    "businessName" TEXT NOT NULL DEFAULT 'Dharti Agri Rentals',
    "logoUrl" TEXT,
    "businessEmail" TEXT,
    "businessPhone" TEXT,
    "address" TEXT,
    "state" TEXT,
    "district" TEXT,
    "village" TEXT,
    "pinCode" TEXT,
    "description" TEXT,
    "gstNumber" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "workingDays" JSONB NOT NULL DEFAULT '["MON","TUE","WED","THU","FRI","SAT"]',
    "openingTime" TEXT NOT NULL DEFAULT '06:00',
    "closingTime" TEXT NOT NULL DEFAULT '20:00',
    "breakDurationMinutes" INTEGER NOT NULL DEFAULT 30,
    "minBookingHours" DECIMAL(6,2) NOT NULL DEFAULT 1,
    "maxBookingHours" DECIMAL(6,2) NOT NULL DEFAULT 12,
    "cancellationCutoffHours" INTEGER NOT NULL DEFAULT 4,
    "bookingAdvanceHours" INTEGER NOT NULL DEFAULT 2,
    "requireManagerApproval" BOOLEAN NOT NULL DEFAULT true,
    "defaultBufferMinutes" INTEGER NOT NULL DEFAULT 30,
    "travelBufferMinutes" INTEGER NOT NULL DEFAULT 15,
    "defaultAreaUnit" "AreaUnit" NOT NULL DEFAULT 'ACRE',
    "bighaToAcreFactor" DECIMAL(8,4) NOT NULL DEFAULT 0.625,
    "defaultPricingUnit" TEXT NOT NULL DEFAULT 'ACRE',
    "defaultHourlyRate" DECIMAL(10,2),
    "defaultAcreageRate" DECIMAL(10,2),
    "defaultDailyRate" DECIMAL(10,2),
    "categoryDefaultRates" JSONB,
    "acceptedPaymentMethods" JSONB NOT NULL DEFAULT '["CASH","UPI","BANK_TRANSFER"]',
    "upiId" TEXT,
    "bankInstructions" TEXT,
    "paymentTerms" TEXT,
    "defaultPaymentDueDays" INTEGER NOT NULL DEFAULT 7,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" "NotificationCategory" NOT NULL,
    "inAppEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dateFormat" TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
    "timeFormat" TEXT NOT NULL DEFAULT '24h',
    "language" TEXT NOT NULL DEFAULT 'en',
    "defaultDashboardView" TEXT NOT NULL DEFAULT 'OVERVIEW',
    "tableRowsPerPage" INTEGER NOT NULL DEFAULT 10,
    "theme" TEXT NOT NULL DEFAULT 'LIGHT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSettings_singletonKey_key" ON "BusinessSettings"("singletonKey");

-- CreateIndex
CREATE INDEX "NotificationPreference_userId_idx" ON "NotificationPreference"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationPreference_userId_category_key" ON "NotificationPreference"("userId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_userId_key" ON "UserPreference"("userId");

-- AddForeignKey
ALTER TABLE "NotificationPreference" ADD CONSTRAINT "NotificationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
