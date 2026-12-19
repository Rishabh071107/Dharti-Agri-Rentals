import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as analyticsController from './analytics.controller.js';
import { analyticsQuerySchema } from './analytics.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/owner-dashboard',
  authorize(ROLES.OWNER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getOwnerDashboard
);

router.get(
  '/manager-dashboard',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getManagerDashboard
);

router.get(
  '/revenue',
  authorize(ROLES.OWNER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getRevenueAnalytics
);

router.get(
  '/expenses',
  authorize(ROLES.OWNER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getExpenseAnalytics
);

router.get(
  '/outstanding-dues',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getOutstandingDues
);

router.get(
  '/machinery-utilization',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getMachineryUtilization
);

router.get(
  '/payroll-summary',
  authorize(ROLES.OWNER),
  validate({ query: analyticsQuerySchema }),
  analyticsController.getPayrollAnalytics
);

export default router;
