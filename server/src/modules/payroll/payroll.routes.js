import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as payrollController from './payroll.controller.js';
import {
  calculatePayrollSchema,
  listPayrollQuerySchema,
  operatorIdParamSchema,
  payPayrollSchema,
  payrollIdParamSchema,
  updateOperatorWageSchema,
} from './payroll.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  payrollController.getPayrollSummary
);

router.get(
  '/operators',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  payrollController.listOperators
);

router.get(
  '/eligible-jobs',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  payrollController.listEligibleJobsForPayroll
);

router.patch(
  '/operators/:operatorId/wage',
  authorize(ROLES.OWNER),
  validate({ params: operatorIdParamSchema, body: updateOperatorWageSchema }),
  payrollController.updateOperatorWage
);

router.post(
  '/calculate',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: calculatePayrollSchema }),
  payrollController.calculatePayroll
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ query: listPayrollQuerySchema }),
  payrollController.listPayrollRecords
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ params: payrollIdParamSchema }),
  payrollController.getPayrollById
);

router.patch(
  '/:id/approve',
  authorize(ROLES.OWNER),
  validate({ params: payrollIdParamSchema }),
  payrollController.approvePayroll
);

router.patch(
  '/:id/pay',
  authorize(ROLES.OWNER),
  validate({ params: payrollIdParamSchema, body: payPayrollSchema }),
  payrollController.payPayroll
);

export default router;
