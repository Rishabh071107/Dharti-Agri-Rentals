import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import * as notificationController from './notification.controller.js';
import {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from './notification.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  validate({ query: listNotificationsQuerySchema }),
  notificationController.list
);

router.get('/unread-count', notificationController.unreadCount);

router.patch('/read-all', notificationController.markAllRead);

router.patch(
  '/:id/read',
  validate({ params: notificationIdParamSchema }),
  notificationController.markRead
);

router.delete('/read', notificationController.deleteRead);

router.delete(
  '/:id',
  validate({ params: notificationIdParamSchema }),
  notificationController.remove
);

export default router;
