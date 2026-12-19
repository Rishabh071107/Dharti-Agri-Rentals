import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import * as jobController from './job.controller.js';
import {
  jobIdParamSchema,
  listJobsQuerySchema,
  createJobSchema,
  reassignJobSchema,
} from './job.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR, ROLES.FARMER),
  validate({ query: listJobsQuerySchema }),
  jobController.list
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ body: createJobSchema }),
  jobController.create
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR, ROLES.FARMER),
  validate({ params: jobIdParamSchema }),
  jobController.getById
);

router.patch(
  '/:id/assignment',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: jobIdParamSchema, body: reassignJobSchema }),
  jobController.reassign
);

export default router;
