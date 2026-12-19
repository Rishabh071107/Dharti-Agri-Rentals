import { z } from 'zod';

export const recommendQuerySchema = z.object({
  bookingId: z.string().uuid('Valid bookingId is required'),
  scheduledStart: z.string().datetime().optional(),
  scheduledEnd: z.string().datetime().optional(),
  bufferMinutes: z.coerce.number().int().min(0).max(240).default(30),
  tzOffsetMinutes: z.coerce.number().int().min(-840).max(840).optional(),
});

export const allocateSchema = z
  .object({
    bookingId: z.string().uuid('Valid bookingId is required'),
    machineryId: z.string().uuid('Valid machineryId is required'),
    operatorId: z.string().uuid('Valid operatorId is required'),
    scheduledStart: z.string().datetime('Valid scheduledStart ISO datetime is required'),
    scheduledEnd: z.string().datetime('Valid scheduledEnd ISO datetime is required'),
    bufferMinutes: z.coerce.number().int().min(0).max(240).default(30),
    estimatedTravelMinutes: z.coerce.number().int().min(0).max(240).default(0),
    tzOffsetMinutes: z.coerce.number().int().min(-840).max(840).optional(),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine((d) => new Date(d.scheduledEnd) > new Date(d.scheduledStart), {
    message: 'scheduledEnd must be after scheduledStart',
    path: ['scheduledEnd'],
  });

export const listScheduleQuerySchema = z.object({
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  machineryId: z.string().uuid().optional(),
  operatorId: z.string().uuid().optional(),
});
