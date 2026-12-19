import { z } from 'zod';

const AREA_UNIT_ENUM = z.enum(['ACRE', 'HECTARE', 'CENT', 'SQ_METER', 'BIGHA']);

export const fieldIdParamSchema = z.object({
  id: z.string().uuid('Valid field ID is required'),
});

export const listFieldsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(100).optional(),
  farmerId: z.string().uuid().optional(),
  village: z.string().trim().max(100).optional(),
  areaUnit: AREA_UNIT_ENUM.optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export const createFieldSchema = z.object({
  farmerId: z.string().uuid('Valid farmer ID is required').optional(),
  fieldName: z.string().trim().min(2, 'Field name must be at least 2 characters').max(120),
  area: z.coerce.number().positive('Registered field area must be greater than zero'),
  areaUnit: AREA_UNIT_ENUM.default('ACRE'),
  village: z.string().trim().min(2, 'Village is required').max(100),
  locationDescription: z.string().trim().min(2, 'Location description is required').max(255),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
});

export const updateFieldSchema = z.object({
  fieldName: z.string().trim().min(2).max(120).optional(),
  area: z.coerce.number().positive('Registered field area must be greater than zero').optional(),
  areaUnit: AREA_UNIT_ENUM.optional(),
  village: z.string().trim().min(2).max(100).optional(),
  locationDescription: z.string().trim().min(2).max(255).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
});

export const updateFieldStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive boolean is required' }),
});
