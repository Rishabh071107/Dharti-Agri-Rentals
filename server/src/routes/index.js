import { Router } from 'express';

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

export default router;
