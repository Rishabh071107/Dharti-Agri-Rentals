import { z } from 'zod';

export const farmerIdParamSchema = z.object({
  id: z.string().uuid('Valid farmer profile ID is required'),
});

export const listFarmersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(100).optional(),
  village: z.string().trim().max(100).optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export const createFarmerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128).optional(),
  address: z.string().trim().min(3, 'Address is required').max(255),
  village: z.string().trim().min(2, 'Village is required').max(100),
  district: z.string().trim().min(2, 'District is required').max(100),
  state: z.string().trim().min(2, 'State is required').max(100),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
});

export const updateFarmerSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  address: z.string().trim().min(3).max(255).optional(),
  village: z.string().trim().min(2).max(100).optional(),
  district: z.string().trim().min(2).max(100).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
});

export const updateFarmerStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive boolean is required' }),
});
