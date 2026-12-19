import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import * as schedulingController from './scheduling.controller.js';
import {
  recommendQuerySchema,
  allocateSchema,
  listScheduleQuerySchema,
} from './scheduling.validation.js';

const router = Router();

router.use(authenticate, authorize(ROLES.OWNER, ROLES.MANAGER));

router.get(
  '/',
  validate({ query: listScheduleQuerySchema }),
  schedulingController.list
);

router.get('/operators', schedulingController.listOperators);

router.get(
  '/recommendations',
  validate({ query: recommendQuerySchema }),
  schedulingController.recommend
);

router.post(
  '/allocate',
  validate({ body: allocateSchema }),
  schedulingController.allocate
);

export default router;
