import { z } from 'zod';

const AREA_UNIT_ENUM = z.enum(['ACRE', 'HECTARE', 'CENT', 'SQ_METER', 'BIGHA']);
const BOOKING_STATUS_ENUM = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
]);

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Valid booking ID is required'),
});

export const listBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(100).optional(),
  status: BOOKING_STATUS_ENUM.optional(),
  farmerId: z.string().uuid().optional(),
  machineryCategoryId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});

export const createBookingSchema = z
  .object({
    farmerId: z.string().uuid('Valid farmerId is required').optional(),
    fieldId: z.string().uuid('Valid fieldId is required').optional().nullable(),
    machineryCategoryId: z.string().uuid('Valid machineryCategoryId is required'),
    requestedMachineId: z.string().uuid('Valid requestedMachineId is required').optional().nullable(),
    requestedArea: z.coerce.number().positive('Requested area must be greater than zero'),
    areaUnit: AREA_UNIT_ENUM.default('ACRE'),
    preferredDate: z.string().min(1, 'Preferred date is required'),
    preferredStartTime: z.string().optional().nullable(),
    preferredEndTime: z.string().optional().nullable(),
    locationDescription: z.string().trim().min(2, 'Service location is required').max(255),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (d) => {
      if (d.preferredStartTime && d.preferredEndTime) {
        return new Date(d.preferredEndTime) > new Date(d.preferredStartTime);
      }
      return true;
    },
    {
      message: 'Preferred end time must be after preferred start time',
      path: ['preferredEndTime'],
    }
  );

export const updateBookingSchema = z
  .object({
    fieldId: z.string().uuid().optional().nullable(),
    machineryCategoryId: z.string().uuid().optional(),
    requestedMachineId: z.string().uuid().optional().nullable(),
    requestedArea: z.coerce.number().positive('Requested area must be greater than zero').optional(),
    areaUnit: AREA_UNIT_ENUM.optional(),
    preferredDate: z.string().optional(),
    preferredStartTime: z.string().optional().nullable(),
    preferredEndTime: z.string().optional().nullable(),
    locationDescription: z.string().trim().min(2).max(255).optional(),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (d) => {
      if (d.preferredStartTime && d.preferredEndTime) {
        return new Date(d.preferredEndTime) > new Date(d.preferredStartTime);
      }
      return true;
    },
    {
      message: 'Preferred end time must be after preferred start time',
      path: ['preferredEndTime'],
    }
  );

export const rejectBookingSchema = z.object({
  rejectionReason: z.string().trim().min(3, 'Rejection reason is required').max(500),
});
