import { z } from 'zod';

export const DATE_PRESETS = [
  'ALL_TIME',
  'TODAY',
  'LAST_7_DAYS',
  'LAST_30_DAYS',
  'CURRENT_MONTH',
  'PREVIOUS_MONTH',
  'CUSTOM',
];

export const analyticsQuerySchema = z.object({
  preset: z.enum(DATE_PRESETS).optional().default('ALL_TIME'),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  village: z.string().trim().max(120).optional(),
  machineryId: z.string().trim().max(100).optional(),
  operatorId: z.string().trim().max(100).optional(),
  jobStatus: z.string().trim().max(50).optional(),
});
