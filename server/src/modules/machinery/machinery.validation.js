import { z } from 'zod';

const MACHINERY_STATUS_ENUM = z.enum([
  'AVAILABLE',
  'ALLOCATED',
  'IN_USE',
  'MAINTENANCE',
  'INACTIVE',
]);

export const idParamSchema = z.object({
  id: z.string().uuid('Valid ID is required'),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
  description: z.string().trim().max(255).optional().nullable(),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(255).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const listMachineryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(100).optional(),
  categoryId: z.string().uuid().optional(),
  status: MACHINERY_STATUS_ENUM.optional(),
});

export const createMachinerySchema = z
  .object({
    categoryId: z.string().uuid('Valid categoryId is required'),
    machineCode: z.string().trim().min(2).max(40).optional(),
    name: z.string().trim().min(2, 'Machine name must be at least 2 characters').max(120),
    brand: z.string().trim().max(80).optional().nullable(),
    model: z.string().trim().max(80).optional().nullable(),
    registrationNumber: z.string().trim().max(60).optional().nullable(),
    capacity: z.string().trim().max(80).optional().nullable(),
    specifications: z.record(z.any()).optional().nullable(),
    hourlyRate: z.coerce.number().min(0, 'Hourly rate must be non-negative').optional().nullable(),
    acreageRate: z.coerce.number().min(0, 'Acreage rate must be non-negative').optional().nullable(),
    dailyRate: z.coerce.number().min(0, 'Daily rate must be non-negative').optional().nullable(),
    status: MACHINERY_STATUS_ENUM.default('AVAILABLE'),
    purchaseDate: z.string().datetime().optional().nullable(),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (d) =>
      (d.hourlyRate !== null && d.hourlyRate !== undefined) ||
      (d.acreageRate !== null && d.acreageRate !== undefined) ||
      (d.dailyRate !== null && d.dailyRate !== undefined),
    {
      message: 'At least one rental rate (hourlyRate, acreageRate, or dailyRate) is required',
      path: ['hourlyRate'],
    }
  );

export const updateMachinerySchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  brand: z.string().trim().max(80).optional().nullable(),
  model: z.string().trim().max(80).optional().nullable(),
  registrationNumber: z.string().trim().max(60).optional().nullable(),
  capacity: z.string().trim().max(80).optional().nullable(),
  specifications: z.record(z.any()).optional().nullable(),
  hourlyRate: z.coerce.number().min(0, 'Hourly rate must be non-negative').optional().nullable(),
  acreageRate: z.coerce.number().min(0, 'Acreage rate must be non-negative').optional().nullable(),
  dailyRate: z.coerce.number().min(0, 'Daily rate must be non-negative').optional().nullable(),
  status: MACHINERY_STATUS_ENUM.optional(),
  purchaseDate: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const updateMachineryStatusSchema = z.object({
  status: MACHINERY_STATUS_ENUM,
});
