import { z } from 'zod';

const MAINTENANCE_STATUS_VALUES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

const decimalNumber = z.coerce.number().finite();

export const maintenanceIdParamSchema = z.object({
  id: z.string().uuid('Invalid maintenance record ID format'),
});

export const machineryIdParamSchema = z.object({
  machineryId: z.string().min(1, 'Machinery ID is required'),
});

export const createMaintenanceSchema = z.object({
  machineryId: z.string().trim().min(1, 'Machinery ID is required'),
  machineryName: z.string().trim().min(1, 'Machinery name is required').max(120),
  machineCode: z.string().trim().max(50).optional(),
  maintenanceType: z.string().trim().min(2, 'Maintenance type is required').max(80),
  description: z.string().trim().min(3, 'Description is required').max(1000),
  scheduledDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  nextServiceDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  cost: decimalNumber.nonnegative('Cost cannot be negative').optional(),
  partsReplaced: z.string().trim().max(500).optional(),
  serviceProvider: z.string().trim().max(120).optional(),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS']).optional().default('SCHEDULED'),
  assignedMechanicId: z.string().uuid('Invalid mechanic ID').optional(),
  performedBy: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const updateMaintenanceSchema = z.object({
  maintenanceType: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(3).max(1000).optional(),
  scheduledDate: z.string().datetime({ offset: true }).or(z.string().date()).nullable().optional(),
  nextServiceDate: z.string().datetime({ offset: true }).or(z.string().date()).nullable().optional(),
  cost: decimalNumber.nonnegative('Cost cannot be negative').nullable().optional(),
  partsReplaced: z.string().trim().max(500).nullable().optional(),
  serviceProvider: z.string().trim().max(120).nullable().optional(),
  status: z.enum(MAINTENANCE_STATUS_VALUES).optional(),
  assignedMechanicId: z.string().uuid('Invalid mechanic ID').nullable().optional(),
  performedBy: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export const completeMaintenanceSchema = z.object({
  completedAt: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  cost: decimalNumber.nonnegative('Cost cannot be negative').optional(),
  partsReplaced: z.string().trim().max(500).optional(),
  serviceProvider: z.string().trim().max(120).optional(),
  performedBy: z.string().trim().max(120).optional(),
  nextServiceDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const listMaintenanceQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(MAINTENANCE_STATUS_VALUES).optional(),
  machineryId: z.string().trim().min(1).optional(),
  maintenanceType: z.string().trim().max(80).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['scheduledDate', 'nextServiceDate', 'createdAt', 'cost']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const availabilityQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
