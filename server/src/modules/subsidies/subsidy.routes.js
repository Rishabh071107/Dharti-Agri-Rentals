import { Router } from 'express';
import { ROLES } from '../../config/roles.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as subsidyController from './subsidy.controller.js';
import {
  addSubsidyDocumentSchema,
  createSubsidySchema,
  listSubsidiesQuerySchema,
  subsidyDocumentParamSchema,
  subsidyIdParamSchema,
  updateSubsidySchema,
  updateSubsidyStatusSchema,
} from './subsidy.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/summary',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  subsidyController.getSubsidySummary
);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ query: listSubsidiesQuerySchema }),
  subsidyController.listSubsidies
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createSubsidySchema }),
  subsidyController.createSubsidy
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: subsidyIdParamSchema }),
  subsidyController.getSubsidyById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: subsidyIdParamSchema, body: updateSubsidySchema }),
  subsidyController.updateSubsidy
);

router.patch(
  '/:id/status',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: subsidyIdParamSchema, body: updateSubsidyStatusSchema }),
  subsidyController.updateSubsidyStatus
);

router.post(
  '/:id/documents',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: subsidyIdParamSchema, body: addSubsidyDocumentSchema }),
  subsidyController.addSubsidyDocument
);

router.get(
  '/:id/documents/:docId',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: subsidyDocumentParamSchema }),
  subsidyController.getSubsidyDocumentFile
);

export default router;
