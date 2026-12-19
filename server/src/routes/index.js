import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import rbacRoutes from './rbac.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Dharti Agri Rentals API is running',
    data: {
      status: 'up',
    },
  });
});

router.use('/auth', authRoutes);
router.use('/rbac', rbacRoutes);

export default router;
