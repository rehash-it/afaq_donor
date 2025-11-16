import { Router } from 'express';
import { body, param } from 'express-validator';
import { PaymentController } from '../controllers/payment.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate, runValidation } from '../middleware/validation.middleware';

const router = Router();

/**
 * @route   POST /api/payment/create
 * @desc    Create a new payment
 * @access  Private
 */
router.post(
  '/create',
  authenticate,
  runValidation([
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
    body('currency').notEmpty().withMessage('Currency is required'),
    body('campaignId').optional().isString(),
    body('description').optional().isString().trim(),
  ]),
  validate,
  PaymentController.createPayment
);

/**
 * @route   GET /api/payment/my-payments
 * @desc    Get payments for current user
 * @access  Private
 */
router.get('/my-payments', authenticate, PaymentController.getMyPayments);

/**
 * @route   GET /api/payment/stats
 * @desc    Get payment statistics
 * @access  Private
 */
router.get('/stats', authenticate, PaymentController.getPaymentStats);

/**
 * @route   GET /api/payment/campaign/:campaignId
 * @desc    Get payments by campaign ID
 * @access  Public
 */
router.get(
  '/campaign/:campaignId',
  runValidation([param('campaignId').isString().notEmpty()]),
  validate,
  PaymentController.getPaymentsByCampaign
);

/**
 * @route   GET /api/payment/:id
 * @desc    Get payment by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  runValidation([param('id').isString().notEmpty()]),
  validate,
  PaymentController.getPayment
);

/**
 * @route   GET /api/payment/:id/verify
 * @desc    Verify payment status with Telebirr
 * @access  Private
 */
router.get(
  '/:id/verify',
  authenticate,
  runValidation([param('id').isString().notEmpty()]),
  validate,
  PaymentController.verifyPayment
);

/**
 * @route   POST /api/payment/:id/cancel
 * @desc    Cancel a payment
 * @access  Private
 */
router.post(
  '/:id/cancel',
  authenticate,
  runValidation([param('id').isString().notEmpty()]),
  validate,
  PaymentController.cancelPayment
);

/**
 * @route   POST /api/payment/:id/refund
 * @desc    Refund a payment (admin only)
 * @access  Private (Admin)
 */
router.post(
  '/:id/refund',
  authenticate,
  requireAdmin,
  runValidation([
    param('id').isString().notEmpty(),
    body('refundAmount').isFloat({ min: 0.01 }).withMessage('Refund amount must be greater than 0'),
    body('refundReason').optional().isString().trim(),
  ]),
  validate,
  PaymentController.refundPayment
);

/**
 * @route   POST /api/payment/webhook/telebirr
 * @desc    Handle Telebirr webhook callbacks
 * @access  Public (verified by signature)
 */
router.post('/webhook/telebirr', PaymentController.handleTelebirrWebhook);

export default router;
