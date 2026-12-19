import { z } from 'zod';

const SUBSIDY_STATUS_VALUES = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'RECEIVED',
];

const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

const decimalNumber = z.coerce.number().finite();

export const subsidyIdParamSchema = z.object({
  id: z.string().uuid('Invalid subsidy application ID format'),
});

export const subsidyDocumentParamSchema = z.object({
  id: z.string().uuid('Invalid subsidy application ID format'),
  docId: z.string().uuid('Invalid document ID format'),
});

export const createSubsidySchema = z.object({
  externalReference: z.string().trim().max(100).optional(),
  farmerId: z.string().trim().min(1).optional(),
  farmerName: z.string().trim().max(120).optional(),
  invoiceId: z.string().uuid('Invalid invoice ID').optional(),
  machineryId: z.string().trim().min(1).optional(),
  machineryName: z.string().trim().max(120).optional(),
  schemeName: z.string().trim().min(3, 'Scheme name is required').max(200),
  eligibleCost: decimalNumber.positive('Eligible cost must be greater than 0'),
  subsidyPercentage: decimalNumber.min(0).max(100).optional(),
  appliedAmount: decimalNumber.positive('Applied amount must be greater than 0').optional(),
  applicationDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  status: z.enum(['DRAFT', 'SUBMITTED']).optional().default('DRAFT'),
  remarks: z.string().trim().max(1000).optional(),
});

export const updateSubsidySchema = z.object({
  externalReference: z.string().trim().max(100).nullable().optional(),
  schemeName: z.string().trim().min(3).max(200).optional(),
  eligibleCost: decimalNumber.positive().optional(),
  subsidyPercentage: decimalNumber.min(0).max(100).nullable().optional(),
  appliedAmount: decimalNumber.positive().optional(),
  applicationDate: z.string().datetime({ offset: true }).or(z.string().date()).nullable().optional(),
  remarks: z.string().trim().max(1000).nullable().optional(),
});

export const updateSubsidyStatusSchema = z.object({
  status: z.enum(SUBSIDY_STATUS_VALUES),
  approvedAmount: decimalNumber.nonnegative().optional(),
  approvalDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  receivedAmount: decimalNumber.positive().optional(),
  receivedDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
  remarks: z.string().trim().max(1000).optional(),
});

export const addSubsidyDocumentSchema = z
  .object({
    name: z.string().trim().min(2, 'Document name is required').max(150),
    fileType: z.enum(ALLOWED_DOCUMENT_TYPES, {
      message: 'Only PDF, JPEG, PNG, or WEBP documents are permitted',
    }),
    sizeBytes: z.coerce
      .number()
      .int()
      .positive()
      .max(5 * 1024 * 1024, 'Document size cannot exceed 5 MB'),
    referenceUrl: z.string().trim().min(3).max(500).optional(),
    contentBase64: z.string().min(4).optional(),
  })
  .refine((data) => Boolean(data.contentBase64 || data.referenceUrl), {
    message: 'Either a file upload (contentBase64) or referenceUrl is required',
  });

export const listSubsidiesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(SUBSIDY_STATUS_VALUES).optional(),
  machineryId: z.string().trim().min(1).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(['applicationDate', 'appliedAmount', 'approvedAmount', 'receivedAmount', 'createdAt']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
