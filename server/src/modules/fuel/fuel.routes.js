import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as fuelController from './fuel.controller.js';
import {
  createFuelSchema,
  fuelIdParamSchema,
  fuelMachineryParamSchema,
  fuelSummaryQuerySchema,
  listFuelQuerySchema,
} from './fuel.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ query: fuelSummaryQuerySchema }),
  fuelController.getFuelSummary
);

router.get(
  '/machinery/:machineryId',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ params: fuelMachineryParamSchema }),
  fuelController.getMachineryFuelHistory
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ query: listFuelQuerySchema }),
  fuelController.listFuelRecords
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ body: createFuelSchema }),
  fuelController.createFuelRecord
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR),
  validate({ params: fuelIdParamSchema }),
  fuelController.getFuelRecordById
);

export default router;
