import { z } from 'zod';

const PAYMENT_METHOD_VALUES = ['CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'OTHER'];

const decimalNumber = z.coerce.number().finite();

export const paymentIdParamSchema = z.object({
  id: z.string().uuid('Invalid payment ID format'),
});

export const paymentInvoiceParamSchema = z.object({
  invoiceId: z.string().uuid('Invalid invoice ID format'),
});

export const recordPaymentSchema = z.object({
  invoiceId: z.string().uuid('Valid invoice ID is required'),
  amount: decimalNumber.positive('Payment amount must be greater than 0'),
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES),
  paymentReference: z.string().trim().max(120).optional(),
  idempotencyKey: z.string().trim().min(4).max(120).optional(),
  paidAt: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const listPaymentsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES).optional(),
  invoiceId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['paidAt', 'amount', 'paymentNumber', 'createdAt']).optional().default('paidAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const listOutstandingQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
});
