import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcrypt';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';
import { NOTIFICATION_CATEGORIES } from '../notifications/notification.validation.js';

export const SETTINGS_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'settings');

function formatBusinessSettings(row) {
  if (!row) return null;
  return {
    ...row,
    minBookingHours: row.minBookingHours != null ? Number(row.minBookingHours) : 1,
    maxBookingHours: row.maxBookingHours != null ? Number(row.maxBookingHours) : 12,
    bighaToAcreFactor: row.bighaToAcreFactor != null ? Number(row.bighaToAcreFactor) : 0.625,
    defaultHourlyRate: row.defaultHourlyRate != null ? Number(row.defaultHourlyRate) : null,
    defaultAcreageRate: row.defaultAcreageRate != null ? Number(row.defaultAcreageRate) : null,
    defaultDailyRate: row.defaultDailyRate != null ? Number(row.defaultDailyRate) : null,
  };
}

export async function getOrCreateBusinessSettings() {
  if (!prisma.businessSettings) {
    return {
      businessName: 'Dharti Agri Rentals',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      openingTime: '06:00',
      closingTime: '20:00',
      breakDurationMinutes: 30,
      minBookingHours: 1,
      maxBookingHours: 12,
      cancellationCutoffHours: 4,
      bookingAdvanceHours: 2,
      requireManagerApproval: true,
      defaultBufferMinutes: 30,
      travelBufferMinutes: 15,
      defaultAreaUnit: 'ACRE',
      bighaToAcreFactor: 0.625,
      defaultPricingUnit: 'ACRE',
      defaultHourlyRate: null,
      defaultAcreageRate: null,
      defaultDailyRate: null,
      categoryDefaultRates: null,
      acceptedPaymentMethods: ['CASH', 'UPI', 'BANK_TRANSFER'],
      upiId: null,
      bankInstructions: null,
      paymentTerms: null,
      defaultPaymentDueDays: 7,
    };
  }

  const row = await prisma.businessSettings.upsert({
    where: { singletonKey: 'DEFAULT' },
    update: {},
    create: { singletonKey: 'DEFAULT' },
  });
  return formatBusinessSettings(row);
}

export async function updateBusinessSettings(data, actorId) {
  const current = await getOrCreateBusinessSettings();

  const nextOpening = data.openingTime ?? current.openingTime;
  const nextClosing = data.closingTime ?? current.closingTime;
  if (nextClosing <= nextOpening) {
    throw new AppError('Closing time must be after opening time', 400);
  }

  const nextMinHours = data.minBookingHours ?? current.minBookingHours;
  const nextMaxHours = data.maxBookingHours ?? current.maxBookingHours;
  if (nextMinHours > nextMaxHours) {
    throw new AppError('Maximum booking duration must be >= minimum booking duration', 400);
  }

  const updated = await prisma.businessSettings.upsert({
    where: { singletonKey: 'DEFAULT' },
    update: {
      ...(data.businessName !== undefined ? { businessName: data.businessName } : {}),
      ...(data.businessEmail !== undefined ? { businessEmail: data.businessEmail || null } : {}),
      ...(data.businessPhone !== undefined ? { businessPhone: data.businessPhone || null } : {}),
      ...(data.address !== undefined ? { address: data.address || null } : {}),
      ...(data.state !== undefined ? { state: data.state || null } : {}),
      ...(data.district !== undefined ? { district: data.district || null } : {}),
      ...(data.village !== undefined ? { village: data.village || null } : {}),
      ...(data.pinCode !== undefined ? { pinCode: data.pinCode || null } : {}),
      ...(data.description !== undefined ? { description: data.description || null } : {}),
      ...(data.gstNumber !== undefined ? { gstNumber: data.gstNumber || null } : {}),
      ...(data.currency !== undefined ? { currency: data.currency } : {}),
      ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      ...(data.workingDays !== undefined ? { workingDays: data.workingDays } : {}),
      ...(data.openingTime !== undefined ? { openingTime: data.openingTime } : {}),
      ...(data.closingTime !== undefined ? { closingTime: data.closingTime } : {}),
      ...(data.breakDurationMinutes !== undefined ? { breakDurationMinutes: data.breakDurationMinutes } : {}),
      ...(data.minBookingHours !== undefined ? { minBookingHours: data.minBookingHours } : {}),
      ...(data.maxBookingHours !== undefined ? { maxBookingHours: data.maxBookingHours } : {}),
      ...(data.cancellationCutoffHours !== undefined ? { cancellationCutoffHours: data.cancellationCutoffHours } : {}),
      ...(data.bookingAdvanceHours !== undefined ? { bookingAdvanceHours: data.bookingAdvanceHours } : {}),
      ...(data.requireManagerApproval !== undefined ? { requireManagerApproval: data.requireManagerApproval } : {}),
      ...(data.defaultBufferMinutes !== undefined ? { defaultBufferMinutes: data.defaultBufferMinutes } : {}),
      ...(data.travelBufferMinutes !== undefined ? { travelBufferMinutes: data.travelBufferMinutes } : {}),
      ...(data.defaultAreaUnit !== undefined ? { defaultAreaUnit: data.defaultAreaUnit } : {}),
      ...(data.bighaToAcreFactor !== undefined ? { bighaToAcreFactor: data.bighaToAcreFactor } : {}),
      ...(data.defaultPricingUnit !== undefined ? { defaultPricingUnit: data.defaultPricingUnit } : {}),
      ...(data.defaultHourlyRate !== undefined ? { defaultHourlyRate: data.defaultHourlyRate } : {}),
      ...(data.defaultAcreageRate !== undefined ? { defaultAcreageRate: data.defaultAcreageRate } : {}),
      ...(data.defaultDailyRate !== undefined ? { defaultDailyRate: data.defaultDailyRate } : {}),
      ...(data.categoryDefaultRates !== undefined ? { categoryDefaultRates: data.categoryDefaultRates } : {}),
      ...(data.acceptedPaymentMethods !== undefined ? { acceptedPaymentMethods: data.acceptedPaymentMethods } : {}),
      ...(data.upiId !== undefined ? { upiId: data.upiId || null } : {}),
      ...(data.bankInstructions !== undefined ? { bankInstructions: data.bankInstructions || null } : {}),
      ...(data.paymentTerms !== undefined ? { paymentTerms: data.paymentTerms || null } : {}),
      ...(data.defaultPaymentDueDays !== undefined ? { defaultPaymentDueDays: data.defaultPaymentDueDays } : {}),
      updatedById: actorId,
    },
    create: {
      singletonKey: 'DEFAULT',
      updatedById: actorId,
    },
  });

  return formatBusinessSettings(updated);
}

export async function updateBusinessLogo(file, actorId) {
  if (!file) {
    throw new AppError('Logo image file is required', 400);
  }
  const logoUrl = `/api/v1/settings/files/${path.basename(file.filename)}`;
  const updated = await prisma.businessSettings.upsert({
    where: { singletonKey: 'DEFAULT' },
    update: { logoUrl, updatedById: actorId },
    create: { singletonKey: 'DEFAULT', logoUrl, updatedById: actorId },
  });
  return formatBusinessSettings(updated);
}

export async function getPublicOperationalDefaults() {
  const s = await getOrCreateBusinessSettings();
  return {
    businessName: s.businessName,
    logoUrl: s.logoUrl,
    currency: s.currency,
    timezone: s.timezone,
    workingDays: s.workingDays,
    openingTime: s.openingTime,
    closingTime: s.closingTime,
    minBookingHours: s.minBookingHours,
    maxBookingHours: s.maxBookingHours,
    cancellationCutoffHours: s.cancellationCutoffHours,
    bookingAdvanceHours: s.bookingAdvanceHours,
    requireManagerApproval: s.requireManagerApproval,
    defaultBufferMinutes: s.defaultBufferMinutes,
    travelBufferMinutes: s.travelBufferMinutes,
    defaultAreaUnit: s.defaultAreaUnit,
    bighaToAcreFactor: s.bighaToAcreFactor,
    defaultPricingUnit: s.defaultPricingUnit,
    defaultHourlyRate: s.defaultHourlyRate,
    defaultAcreageRate: s.defaultAcreageRate,
    defaultDailyRate: s.defaultDailyRate,
    categoryDefaultRates: s.categoryDefaultRates,
    acceptedPaymentMethods: s.acceptedPaymentMethods,
    upiId: s.upiId,
    bankInstructions: s.bankInstructions,
    paymentTerms: s.paymentTerms,
    defaultPaymentDueDays: s.defaultPaymentDueDays,
  };
}

export async function getAccountProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: SAFE_USER_SELECT,
  });
  if (!user) {
    throw new AppError('User account not found', 404);
  }
  return user;
}

export async function updateAccountProfile(userId, data) {
  const existingEmail = await prisma.user.findFirst({
    where: {
      email: data.email,
      id: { not: userId },
    },
    select: { id: true },
  });
  if (existingEmail) {
    throw new AppError('This email address is already in use by another account', 409);
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone || null,
    },
    select: SAFE_USER_SELECT,
  });
}

export async function updateAccountAvatar(userId, file) {
  if (!file) {
    throw new AppError('Profile image file is required', 400);
  }
  const avatarUrl = `/api/v1/settings/files/${path.basename(file.filename)}`;
  return prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
    select: SAFE_USER_SELECT,
  });
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User account not found', 404);
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect', 401);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

export async function getNotificationPreferences(userId) {
  const rows = prisma.notificationPreference
    ? await prisma.notificationPreference.findMany({ where: { userId } })
    : [];
  const byCategory = new Map(rows.map((r) => [r.category, r.inAppEnabled]));

  return NOTIFICATION_CATEGORIES.map((category) => ({
    category,
    inAppEnabled: byCategory.has(category) ? byCategory.get(category) : true,
  }));
}

export async function updateNotificationPreferences(userId, preferences) {
  await prisma.$transaction(
    preferences.map((pref) =>
      prisma.notificationPreference.upsert({
        where: {
          userId_category: {
            userId,
            category: pref.category,
          },
        },
        update: { inAppEnabled: pref.inAppEnabled },
        create: {
          userId,
          category: pref.category,
          inAppEnabled: pref.inAppEnabled,
        },
      })
    )
  );

  return getNotificationPreferences(userId);
}

export async function getUserPreferences(userId) {
  if (!prisma.userPreference) {
    return {
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      language: 'en',
      defaultDashboardView: 'OVERVIEW',
      tableRowsPerPage: 10,
      theme: 'LIGHT',
    };
  }

  return prisma.userPreference.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export async function updateUserPreferences(userId, data) {
  return prisma.userPreference.upsert({
    where: { userId },
    update: {
      ...(data.dateFormat !== undefined ? { dateFormat: data.dateFormat } : {}),
      ...(data.timeFormat !== undefined ? { timeFormat: data.timeFormat } : {}),
      ...(data.language !== undefined ? { language: data.language } : {}),
      ...(data.defaultDashboardView !== undefined ? { defaultDashboardView: data.defaultDashboardView } : {}),
      ...(data.tableRowsPerPage !== undefined ? { tableRowsPerPage: data.tableRowsPerPage } : {}),
      ...(data.theme !== undefined ? { theme: data.theme } : {}),
    },
    create: {
      userId,
      ...data,
    },
  });
}

export async function getSystemInfo() {
  let version = '0.1.0';
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const pkgRaw = await fs.readFile(pkgPath, 'utf8');
    const pkg = JSON.parse(pkgRaw);
    if (pkg.version) version = pkg.version;
  } catch {
    // Keep fallback version
  }

  let databaseStatus = 'DISCONNECTED';
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseStatus = 'CONNECTED';
  } catch {
    databaseStatus = 'DISCONNECTED';
  }

  return {
    applicationName: 'Dharti Agri Rentals',
    version,
    databaseStatus,
    systemStatus: databaseStatus === 'CONNECTED' ? 'OPERATIONAL' : 'DEGRADED',
    backupInfo: 'Automated backup not configured in this environment',
    checkedAt: new Date().toISOString(),
  };
}
