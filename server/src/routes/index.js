import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';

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

export default router;
