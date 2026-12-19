import { z } from 'zod';

const INVOICE_STATUS_VALUES = ['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED'];

const decimalNumber = z.coerce.number().finite();

export const invoiceIdParamSchema = z.object({
  id: z.string().uuid('Invalid invoice ID format'),
});

export const generateInvoiceParamSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
});

const additionalItemSchema = z.object({
  description: z.string().trim().min(2, 'Item description is required').max(200),
  quantity: decimalNumber.positive('Quantity must be greater than 0'),
  unit: z.string().trim().min(1, 'Unit is required').max(30),
  unitRate: decimalNumber.nonnegative('Unit rate cannot be negative'),
});

const jobContextSchema = z.object({
  jobNumber: z.string().trim().min(1).max(50).optional(),
  bookingId: z.string().trim().min(1).optional(),
  farmerId: z.string().trim().min(1, 'Farmer ID is required'),
  farmerUserId: z.string().uuid().optional(),
  farmerName: z.string().trim().min(1, 'Farmer name is required').max(120),
  farmerPhone: z.string().trim().max(30).optional(),
  farmerVillage: z.string().trim().max(120).optional(),
  machineryId: z.string().trim().min(1).optional(),
  machineryName: z.string().trim().min(1, 'Machinery name is required').max(120),
  status: z.string().trim().min(1),
  completedArea: decimalNumber.positive('Completed area must be positive').optional(),
  actualHours: decimalNumber.positive('Actual hours must be positive').optional(),
  areaUnit: z.string().trim().min(1).max(30).default('ACRE'),
  unitRate: decimalNumber.nonnegative('Rental rate cannot be negative'),
  rateUnit: z.string().trim().min(1).max(30).optional(),
});

export const generateInvoiceBodySchema = z
  .object({
    status: z.enum(['DRAFT', 'ISSUED']).optional().default('ISSUED'),
    discount: decimalNumber.nonnegative('Discount cannot be negative').optional().default(0),
    taxRate: decimalNumber
      .min(0, 'Tax rate cannot be negative')
      .max(100, 'Tax rate cannot exceed 100%')
      .optional()
      .default(0),
    dueDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
    notes: z.string().trim().max(1000).optional(),
    additionalItems: z.array(additionalItemSchema).max(20).optional().default([]),
    jobContext: jobContextSchema.optional(),
  })
  .default({});

export const listInvoicesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(INVOICE_STATUS_VALUES).optional(),
  farmerId: z.string().trim().min(1).optional(),
  jobId: z.string().trim().min(1).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['issuedAt', 'totalAmount', 'balanceAmount', 'invoiceNumber', 'createdAt']).optional().default('issuedAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(INVOICE_STATUS_VALUES),
  reason: z.string().trim().max(500).optional(),
});

export const updateInvoiceSchema = z.object({
  discount: decimalNumber.nonnegative('Discount cannot be negative').optional(),
  taxRate: decimalNumber
    .min(0, 'Tax rate cannot be negative')
    .max(100, 'Tax rate cannot exceed 100%')
    .optional(),
  dueDate: z.string().datetime({ offset: true }).or(z.string().date()).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});
