import { z } from 'zod';

const JOB_STATUS_ENUM = z.enum([
  'ASSIGNED',
  'ACCEPTED',
  'IN_PROGRESS',
  'SUBMITTED',
  'VERIFIED',
  'DISPUTED',
  'CANCELLED',
]);

export const jobIdParamSchema = z.object({
  id: z.string().uuid('Valid job ID is required'),
});

export const listJobsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(100).optional(),
  status: JOB_STATUS_ENUM.optional(),
  operatorId: z.string().uuid().optional(),
  machineryId: z.string().uuid().optional(),
  farmerId: z.string().uuid().optional(),
});

export const createJobSchema = z
  .object({
    bookingId: z.string().uuid('Valid bookingId is required'),
    machineryId: z.string().uuid('Valid machineryId is required').optional(),
    operatorId: z.string().uuid('Valid operatorId is required').optional(),
    scheduledStart: z.string().datetime().optional(),
    scheduledEnd: z.string().datetime().optional(),
    managerNotes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (d) => {
      if (d.scheduledStart && d.scheduledEnd) {
        return new Date(d.scheduledEnd) > new Date(d.scheduledStart);
      }
      return true;
    },
    { message: 'scheduledEnd must be after scheduledStart', path: ['scheduledEnd'] }
  );

export const reassignJobSchema = z
  .object({
    machineryId: z.string().uuid().optional(),
    operatorId: z.string().uuid().optional(),
    scheduledStart: z.string().datetime().optional(),
    scheduledEnd: z.string().datetime().optional(),
    managerNotes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (d) => {
      if (d.scheduledStart && d.scheduledEnd) {
        return new Date(d.scheduledEnd) > new Date(d.scheduledStart);
      }
      return true;
    },
    { message: 'scheduledEnd must be after scheduledStart', path: ['scheduledEnd'] }
  );
