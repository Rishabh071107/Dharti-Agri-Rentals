import { z } from 'zod';

export const NOTIFICATION_TYPES = ['INFO', 'SUCCESS', 'WARNING', 'ERROR'];
export const NOTIFICATION_CATEGORIES = [
  'BOOKING',
  'SCHEDULING',
  'JOB',
  'INVOICE',
  'PAYMENT',
  'MAINTENANCE',
  'FUEL',
  'PAYROLL',
  'SUBSIDY',
  'SYSTEM',
];

export const notificationIdParamSchema = z.object({
  id: z.string().uuid('Valid notification ID is required'),
});

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  category: z.enum(NOTIFICATION_CATEGORIES).optional(),
  type: z.enum(NOTIFICATION_TYPES).optional(),
  isRead: z
    .enum(['true', 'false'])
    .optional(),
});
