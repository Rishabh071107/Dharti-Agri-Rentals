import { z } from 'zod';

const PAYROLL_STATUS_VALUES = ['DRAFT', 'CALCULATED', 'APPROVED', 'PAID', 'CANCELLED'];
const decimalNumber = z.coerce.number().finite();

export const payrollIdParamSchema = z.object({
  id: z.string().uuid('Invalid payroll ID format'),
});

export const operatorIdParamSchema = z.object({
  operatorId: z.string().uuid('Invalid operator profile ID format'),
});

export const updateOperatorWageSchema = z.object({
  hourlyWage: decimalNumber.nonnegative('Hourly wage cannot be negative'),
});

const verifiedJobInputSchema = z.object({
  jobId: z.string().trim().min(1, 'Job ID is required'),
  jobNumber: z.string().trim().max(50).optional(),
  status: z.string().trim().min(1),
  workDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  verifiedHours: decimalNumber.positive('Verified hours must be positive'),
});

export const calculatePayrollSchema = z.object({
  operatorId: z.string().uuid('Valid operator profile ID is required'),
  periodStart: z.string().datetime({ offset: true }).or(z.string().date()),
  periodEnd: z.string().datetime({ offset: true }).or(z.string().date()),
  adjustments: decimalNumber.optional().default(0),
  adjustmentReason: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
  verifiedJobs: z.array(verifiedJobInputSchema).optional(),
});

export const payPayrollSchema = z.object({
  paidAt: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  paymentReference: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const listPayrollQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(PAYROLL_STATUS_VALUES).optional(),
  operatorId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['periodEnd', 'finalAmount', 'payrollNumber', 'createdAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
