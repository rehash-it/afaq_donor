import { Router } from 'express';
import { body, param } from 'express-validator';
import { CurrencyController } from '../controllers/currency.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate, runValidation } from '../middleware/validation.middleware';

const router = Router();

/**
 * @route   GET /api/currency
 * @desc    Get all active currencies
 * @access  Public
 */
router.get('/', CurrencyController.getAllCurrencies);

/**
 * @route   GET /api/currency/rates
 * @desc    Get exchange rates for all currencies
 * @access  Public
 */
router.get('/rates', CurrencyController.getExchangeRates);

/**
 * @route   POST /api/currency/convert
 * @desc    Convert amount between currencies
 * @access  Public
 */
router.post(
  '/convert',
  runValidation([
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
    body('fromCurrency').isString().isLength({ min: 3, max: 3 }).withMessage('Invalid currency code'),
    body('toCurrency').isString().isLength({ min: 3, max: 3 }).withMessage('Invalid currency code'),
  ]),
  validate,
  CurrencyController.convertCurrency
);

/**
 * @route   GET /api/currency/:code
 * @desc    Get currency by code
 * @access  Public
 */
router.get(
  '/:code',
  runValidation([param('code').isString().isLength({ min: 3, max: 3 })]),
  validate,
  CurrencyController.getCurrency
);

/**
 * @route   PUT /api/currency
 * @desc    Create or update a currency (admin only)
 * @access  Private (Admin)
 */
router.put(
  '/',
  authenticate,
  requireAdmin,
  runValidation([
    body('code').isString().isLength({ min: 3, max: 3 }).withMessage('Currency code must be 3 letters'),
    body('name').isString().notEmpty().withMessage('Currency name is required'),
    body('symbol').isString().notEmpty().withMessage('Currency symbol is required'),
    body('exchangeRate').isFloat({ min: 0 }).withMessage('Exchange rate must be positive'),
    body('isActive').isBoolean().withMessage('isActive must be a boolean'),
  ]),
  validate,
  CurrencyController.upsertCurrency
);

/**
 * @route   PATCH /api/currency/:code/rate
 * @desc    Update exchange rate for a currency (admin only)
 * @access  Private (Admin)
 */
router.patch(
  '/:code/rate',
  authenticate,
  requireAdmin,
  runValidation([
    param('code').isString().isLength({ min: 3, max: 3 }),
    body('rate').isFloat({ min: 0 }).withMessage('Rate must be a positive number'),
  ]),
  validate,
  CurrencyController.updateExchangeRate
);

/**
 * @route   PATCH /api/currency/:code/active
 * @desc    Activate or deactivate a currency (admin only)
 * @access  Private (Admin)
 */
router.patch(
  '/:code/active',
  authenticate,
  requireAdmin,
  runValidation([
    param('code').isString().isLength({ min: 3, max: 3 }),
    body('isActive').isBoolean().withMessage('isActive must be a boolean'),
  ]),
  validate,
  CurrencyController.setActive
);

/**
 * @route   POST /api/currency/bulk-update-rates
 * @desc    Bulk update exchange rates (admin only)
 * @access  Private (Admin)
 */
router.post(
  '/bulk-update-rates',
  authenticate,
  requireAdmin,
  runValidation([body('rates').isArray().withMessage('rates must be an array')]),
  validate,
  CurrencyController.bulkUpdateRates
);

/**
 * @route   DELETE /api/currency/:code
 * @desc    Delete a currency (admin only)
 * @access  Private (Admin)
 */
router.delete(
  '/:code',
  authenticate,
  requireAdmin,
  runValidation([param('code').isString().isLength({ min: 3, max: 3 })]),
  validate,
  CurrencyController.deleteCurrency
);

export default router;
