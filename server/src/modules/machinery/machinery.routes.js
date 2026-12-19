import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ALL_ROLES, ROLES } from '../../config/roles.js';
import * as machineryController from './machinery.controller.js';
import {
  idParamSchema,
  createCategorySchema,
  updateCategorySchema,
  listMachineryQuerySchema,
  createMachinerySchema,
  updateMachinerySchema,
  updateMachineryStatusSchema,
} from './machinery.validation.js';

const router = Router();

router.use(authenticate);

router.get('/categories', authorize(...ALL_ROLES), machineryController.listCategories);

router.post(
  '/categories',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createCategorySchema }),
  machineryController.createCategory
);

router.patch(
  '/categories/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: idParamSchema, body: updateCategorySchema }),
  machineryController.updateCategory
);

router.get(
  '/available',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  machineryController.listAvailable
);

router.get(
  '/',
  authorize(...ALL_ROLES),
  validate({ query: listMachineryQuerySchema }),
  machineryController.list
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createMachinerySchema }),
  machineryController.create
);

router.get(
  '/:id',
  authorize(...ALL_ROLES),
  validate({ params: idParamSchema }),
  machineryController.getById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: idParamSchema, body: updateMachinerySchema }),
  machineryController.update
);

router.patch(
  '/:id/status',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: idParamSchema, body: updateMachineryStatusSchema }),
  machineryController.updateStatus
);

router.delete(
  '/:id',
  authorize(ROLES.OWNER),
  validate({ params: idParamSchema }),
  machineryController.remove
);

export default router;
