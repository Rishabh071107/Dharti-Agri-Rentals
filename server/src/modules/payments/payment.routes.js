import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as paymentController from './payment.controller.js';
import {
  listOutstandingQuerySchema,
  listPaymentsQuerySchema,
  paymentIdParamSchema,
  paymentInvoiceParamSchema,
  recordPaymentSchema,
} from './payment.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  paymentController.getPaymentSummary
);

router.get(
  '/outstanding',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ query: listOutstandingQuerySchema }),
  paymentController.getOutstandingInvoices
);

router.get(
  '/invoice/:invoiceId',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: paymentInvoiceParamSchema }),
  paymentController.getPaymentsByInvoice
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ query: listPaymentsQuerySchema }),
  paymentController.listPayments
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: recordPaymentSchema }),
  paymentController.recordPayment
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: paymentIdParamSchema }),
  paymentController.getPaymentById
);

export default router;
