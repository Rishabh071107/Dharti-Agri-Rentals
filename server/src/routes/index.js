import { Router } from 'express';
import prisma from '../config/prisma.js';
import authRoutes from '../modules/auth/auth.routes.js';
import rbacRoutes from './rbac.routes.js';
import farmerRoutes from '../modules/farmers/farmer.routes.js';
import fieldRoutes from '../modules/fields/field.routes.js';
import machineryRoutes from '../modules/machinery/machinery.routes.js';
import bookingRoutes from '../modules/bookings/booking.routes.js';
import schedulingRoutes from '../modules/scheduling/scheduling.routes.js';
import jobRoutes from '../modules/jobs/job.routes.js';
import operationsRoutes from '../modules/operations/operations.routes.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, {
      status: 200,
      message: 'Dharti Agri Rentals API is running',
      data: {
        status: 'healthy',
        database: 'connected',
      },
    });
  } catch {
    return sendError(res, {
      status: 503,
      message: 'Database connectivity check failed',
      errors: [{ field: 'database', message: 'disconnected' }],
    });
  }
});

router.use('/auth', authRoutes);
router.use('/rbac', rbacRoutes);
router.use('/farmers', farmerRoutes);
router.use('/fields', fieldRoutes);
router.use('/machinery', machineryRoutes);
router.use('/bookings', bookingRoutes);
router.use('/scheduling', schedulingRoutes);
router.use('/jobs', jobRoutes);
router.use('/operations', operationsRoutes);

export default router;
