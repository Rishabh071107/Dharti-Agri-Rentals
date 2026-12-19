import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as invoiceController from './invoice.controller.js';
import {
  generateInvoiceBodySchema,
  generateInvoiceParamSchema,
  invoiceIdParamSchema,
  listInvoicesQuerySchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
} from './invoice.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/farmers',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  invoiceController.listFarmersForInvoicing
);

router.get(
  '/machinery',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  invoiceController.listMachineryForInvoicing
);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  invoiceController.getInvoiceSummary
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ query: listInvoicesQuerySchema }),
  invoiceController.listInvoices
);

router.post(
  '/generate/:jobId',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: generateInvoiceParamSchema, body: generateInvoiceBodySchema }),
  invoiceController.generateInvoice
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: invoiceIdParamSchema }),
  invoiceController.getInvoiceById
);

router.get(
  '/:id/items',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: invoiceIdParamSchema }),
  invoiceController.getInvoiceItems
);

router.get(
  '/:id/payments',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: invoiceIdParamSchema }),
  invoiceController.getInvoicePayments
);

router.patch(
  '/:id/status',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: invoiceIdParamSchema, body: updateInvoiceStatusSchema }),
  invoiceController.updateInvoiceStatus
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: invoiceIdParamSchema, body: updateInvoiceSchema }),
  invoiceController.updateInvoice
);

router.delete(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: invoiceIdParamSchema }),
  invoiceController.deleteInvoice
);

export default router;
