import { z } from 'zod';

const decimalNumber = z.coerce.number().finite();

export const fuelIdParamSchema = z.object({
  id: z.string().uuid('Invalid fuel record ID format'),
});

export const fuelMachineryParamSchema = z.object({
  machineryId: z.string().min(1, 'Machinery ID is required'),
});

export const createFuelSchema = z.object({
  machineryId: z.string().trim().min(1, 'Machinery ID is required'),
  machineryName: z.string().trim().min(1, 'Machinery name is required').max(120),
  machineCode: z.string().trim().max(50).optional(),
  jobId: z.string().trim().min(1).optional(),
  jobNumber: z.string().trim().max(50).optional(),
  quantityLitres: decimalNumber.positive('Quantity in litres must be greater than 0'),
  pricePerLitre: decimalNumber.positive('Price per litre must be greater than 0'),
  fuelDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  supplier: z.string().trim().max(120).optional(),
  meterReading: decimalNumber.nonnegative('Meter reading cannot be negative').optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const listFuelQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  machineryId: z.string().trim().min(1).optional(),
  jobId: z.string().trim().min(1).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['fuelDate', 'totalCost', 'quantityLitres', 'createdAt']).optional().default('fuelDate'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const fuelSummaryQuerySchema = z.object({
  machineryId: z.string().trim().min(1).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});
