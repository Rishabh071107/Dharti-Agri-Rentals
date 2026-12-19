import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import * as fieldController from './field.controller.js';
import {
  fieldIdParamSchema,
  listFieldsQuerySchema,
  createFieldSchema,
  updateFieldSchema,
  updateFieldStatusSchema,
} from './field.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ query: listFieldsQuerySchema }),
  fieldController.list
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ body: createFieldSchema }),
  fieldController.create
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: fieldIdParamSchema }),
  fieldController.getById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: fieldIdParamSchema, body: updateFieldSchema }),
  fieldController.update
);

router.patch(
  '/:id/status',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: fieldIdParamSchema, body: updateFieldStatusSchema }),
  fieldController.updateStatus
);

export default router;
