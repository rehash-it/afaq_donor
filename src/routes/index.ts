import { Router } from 'express';
import authRoutes from './auth.routes';
import paymentRoutes from './payment.routes';
import currencyRoutes from './currency.routes';

const router = Router();

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

/**
 * API information endpoint
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'Afaq Donor API',
      version: '1.0.0',
      description: 'Mock API for Afaq Donor Platform with multi-currency and Telebirr payment support',
      endpoints: {
        auth: '/api/auth',
        payment: '/api/payment',
        currency: '/api/currency',
        health: '/api/health',
      },
      documentation: '/api/docs',
    },
  });
});

/**
 * Mount route modules
 */
router.use('/auth', authRoutes);
router.use('/payment', paymentRoutes);
router.use('/currency', currencyRoutes);

export default router;
