import { z } from 'zod';
import { NOTIFICATION_CATEGORIES } from '../notifications/notification.validation.js';

const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const WORKING_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const PAYMENT_METHODS = ['CASH', 'UPI', 'BANK_TRANSFER'];

export const updateBusinessSettingsSchema = z
  .object({
    businessName: z.string().trim().min(2, 'Business name is required').max(120).optional(),
    businessEmail: z.string().trim().email('Valid business email is required').or(z.literal('')).optional().nullable(),
    businessPhone: z.string().trim().max(30).optional().nullable(),
    address: z.string().trim().max(255).optional().nullable(),
    state: z.string().trim().max(80).optional().nullable(),
    district: z.string().trim().max(80).optional().nullable(),
    village: z.string().trim().max(100).optional().nullable(),
    pinCode: z.string().trim().max(20).optional().nullable(),
    description: z.string().trim().max(500).optional().nullable(),
    gstNumber: z.string().trim().max(30).optional().nullable(),
    currency: z.string().trim().min(3).max(10).optional(),
    timezone: z.string().trim().min(2).max(80).optional(),
    workingDays: z.array(z.enum(WORKING_DAYS)).min(1, 'Select at least one working day').optional(),
    openingTime: z.string().regex(TIME_HHMM_REGEX, 'Opening time must be HH:MM').optional(),
    closingTime: z.string().regex(TIME_HHMM_REGEX, 'Closing time must be HH:MM').optional(),
    breakDurationMinutes: z.coerce.number().int().min(0).max(240).optional(),
    minBookingHours: z.coerce.number().min(0.5).max(24).optional(),
    maxBookingHours: z.coerce.number().min(1).max(72).optional(),
    cancellationCutoffHours: z.coerce.number().int().min(0).max(168).optional(),
    bookingAdvanceHours: z.coerce.number().int().min(0).max(720).optional(),
    requireManagerApproval: z.boolean().optional(),
    defaultBufferMinutes: z.coerce.number().int().min(0).max(180).optional(),
    travelBufferMinutes: z.coerce.number().int().min(0).max(180).optional(),
    defaultAreaUnit: z.enum(['ACRE', 'HECTARE', 'CENT', 'SQ_METER', 'BIGHA']).optional(),
    bighaToAcreFactor: z.coerce.number().positive('Bigha conversion factor must be positive').max(10).optional(),
    defaultPricingUnit: z.enum(['ACRE', 'HOUR', 'DAY']).optional(),
    defaultHourlyRate: z.coerce.number().min(0).optional().nullable(),
    defaultAcreageRate: z.coerce.number().min(0).optional().nullable(),
    defaultDailyRate: z.coerce.number().min(0).optional().nullable(),
    categoryDefaultRates: z
      .record(
        z.string(),
        z.object({
          hourlyRate: z.coerce.number().min(0).optional().nullable(),
          acreageRate: z.coerce.number().min(0).optional().nullable(),
          dailyRate: z.coerce.number().min(0).optional().nullable(),
        })
      )
      .optional()
      .nullable(),
    acceptedPaymentMethods: z.array(z.enum(PAYMENT_METHODS)).min(1, 'Select at least one payment method').optional(),
    upiId: z.string().trim().max(120).optional().nullable(),
    bankInstructions: z.string().trim().max(500).optional().nullable(),
    paymentTerms: z.string().trim().max(300).optional().nullable(),
    defaultPaymentDueDays: z.coerce.number().int().min(0).max(180).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.openingTime && data.closingTime && data.closingTime <= data.openingTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['closingTime'],
        message: 'Closing time must be after opening time',
      });
    }
    if (
      data.minBookingHours !== undefined &&
      data.maxBookingHours !== undefined &&
      data.minBookingHours > data.maxBookingHours
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxBookingHours'],
        message: 'Maximum booking duration must be >= minimum booking duration',
      });
    }
  });

export const updateAccountSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().max(25).optional().nullable(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(100),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmPassword'],
  });

export const updateNotificationPreferencesSchema = z.object({
  preferences: z
    .array(
      z.object({
        category: z.enum(NOTIFICATION_CATEGORIES),
        inAppEnabled: z.boolean(),
      })
    )
    .min(1),
});

export const updateUserPreferencesSchema = z.object({
  dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']).optional(),
  timeFormat: z.enum(['12h', '24h']).optional(),
  language: z.enum(['en', 'hi']).optional(),
  defaultDashboardView: z.enum(['OVERVIEW', 'ANALYTICS', 'OPERATIONS']).optional(),
  tableRowsPerPage: z.coerce.number().int().min(5).max(100).optional(),
  theme: z.enum(['LIGHT']).optional(),
});
