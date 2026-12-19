import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { ROLES } from '../../config/roles.js';
import * as bookingController from './booking.controller.js';
import {
  bookingIdParamSchema,
  listBookingsQuerySchema,
  createBookingSchema,
  updateBookingSchema,
  rejectBookingSchema,
} from './booking.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ query: listBookingsQuerySchema }),
  bookingController.list
);

router.post(
  '/',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ body: createBookingSchema }),
  bookingController.create
);

router.get(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: bookingIdParamSchema }),
  bookingController.getById
);

router.patch(
  '/:id',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: bookingIdParamSchema, body: updateBookingSchema }),
  bookingController.update
);

router.post(
  '/:id/approve',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: bookingIdParamSchema }),
  bookingController.approve
);

router.post(
  '/:id/reject',
  authorize(ROLES.OWNER, ROLES.MANAGER),
  validate({ params: bookingIdParamSchema, body: rejectBookingSchema }),
  bookingController.reject
);

router.post(
  '/:id/cancel',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  validate({ params: bookingIdParamSchema }),
  bookingController.cancel
);

export default router;
