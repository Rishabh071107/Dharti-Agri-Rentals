import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import * as farmerController from './farmer.controller.js';
import {
  farmerIdParamSchema,
  listFarmersQuerySchema,
  createFarmerSchema,
  updateFarmerSchema,
  updateFarmerStatusSchema,
} from './farmer.validation.js';

const router = Router();

router.use(authenticate);

router.get('/me', authorize(ROLES.FARMER), farmerController.getMe);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ query: listFarmersQuerySchema }),
  farmerController.list
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createFarmerSchema }),
  farmerController.create
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: farmerIdParamSchema }),
  farmerController.getById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: farmerIdParamSchema, body: updateFarmerSchema }),
  farmerController.update
);

router.patch(
  '/:id/status',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: farmerIdParamSchema, body: updateFarmerStatusSchema }),
  farmerController.updateStatus
);

router.get(
  '/:id/bookings',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: farmerIdParamSchema }),
  farmerController.getBookings
);

router.get(
  '/:id/fields',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: farmerIdParamSchema }),
  farmerController.getFields
);

export default router;
