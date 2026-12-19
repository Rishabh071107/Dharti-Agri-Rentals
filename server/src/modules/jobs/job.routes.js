import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import { uploadEvidenceMiddleware } from '../../middleware/upload.middleware.js';
import * as jobController from './job.controller.js';
import {
  jobIdParamSchema,
  evidenceIdParamSchema,
  listJobsQuerySchema,
  createJobSchema,
  reassignJobSchema,
  startJobSchema,
  completeJobSchema,
  verifyJobSchema,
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

router.post(
  '/:id/start',
  authorize(ROLES.OPERATOR, ROLES.MANAGER),
  validate({ params: jobIdParamSchema, body: startJobSchema }),
  jobController.start
);

router.post(
  '/:id/complete',
  authorize(ROLES.OPERATOR, ROLES.MANAGER),
  validate({ params: jobIdParamSchema, body: completeJobSchema }),
  jobController.complete
);

router.post(
  '/:id/evidence',
  authorize(ROLES.OPERATOR, ROLES.MANAGER),
  validate({ params: jobIdParamSchema }),
  uploadEvidenceMiddleware,
  jobController.uploadEvidence
);

router.get(
  '/:id/evidence/:evidenceId/file',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.OPERATOR, ROLES.FARMER),
  validate({ params: evidenceIdParamSchema }),
  jobController.getEvidenceFile
);

router.post(
  '/:id/verify',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: jobIdParamSchema, body: verifyJobSchema }),
  jobController.verify
);

export default router;
