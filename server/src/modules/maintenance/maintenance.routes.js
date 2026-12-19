import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as maintenanceController from './maintenance.controller.js';
import {
  availabilityQuerySchema,
  completeMaintenanceSchema,
  createMaintenanceSchema,
  listMaintenanceQuerySchema,
  machineryIdParamSchema,
  maintenanceIdParamSchema,
  updateMaintenanceSchema,
} from './maintenance.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/mechanics',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  maintenanceController.listMechanics
);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  maintenanceController.getMaintenanceSummary
);

router.get(
  '/upcoming',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  maintenanceController.getUpcomingMaintenance
);

router.get(
  '/machinery/:machineryId/availability',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR, ROLES.MECHANIC),
  validate({ params: machineryIdParamSchema, query: availabilityQuerySchema }),
  maintenanceController.getMachineryMaintenanceAvailability
);

router.get(
  '/machinery/:machineryId',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  validate({ params: machineryIdParamSchema }),
  maintenanceController.getMachineryMaintenanceHistory
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  validate({ query: listMaintenanceQuerySchema }),
  maintenanceController.listMaintenance
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createMaintenanceSchema }),
  maintenanceController.createMaintenance
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  validate({ params: maintenanceIdParamSchema }),
  maintenanceController.getMaintenanceById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  validate({ params: maintenanceIdParamSchema, body: updateMaintenanceSchema }),
  maintenanceController.updateMaintenance
);

router.patch(
  '/:id/complete',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.MECHANIC),
  validate({ params: maintenanceIdParamSchema, body: completeMaintenanceSchema }),
  maintenanceController.completeMaintenance
);

export default router;
