import { Request, Response } from 'express';
import { CurrencyService } from '../services/currency.service';
import { ResponseUtil } from '../utils/response';
import { Currency } from '../types';

export class CurrencyController {
  /**
   * Get all currencies
   * GET /api/currency
   */
  static async getAllCurrencies(req: Request, res: Response): Promise<Response> {
    try {
      const currencies = await CurrencyService.getAllCurrencies();
      return ResponseUtil.success(res, currencies);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Get currency by code
   * GET /api/currency/:code
   */
  static async getCurrency(req: Request, res: Response): Promise<Response> {
    try {
      const { code } = req.params;
      const currency = await CurrencyService.getCurrencyByCode(code.toUpperCase());
      return ResponseUtil.success(res, currency);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 404);
    }
  }

  /**
   * Create or update a currency (admin only)
   * PUT /api/currency
   */
  static async upsertCurrency(req: Request, res: Response): Promise<Response> {
    try {
      const currencyData: Currency = {
        ...req.body,
        code: req.body.code.toUpperCase(),
      };

      const currency = await CurrencyService.upsertCurrency(currencyData);
      return ResponseUtil.success(res, currency);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Update exchange rate (admin only)
   * PATCH /api/currency/:code/rate
   */
  static async updateExchangeRate(req: Request, res: Response): Promise<Response> {
    try {
      const { code } = req.params;
      const { rate } = req.body;

      if (!rate) {
        return ResponseUtil.error(res, 'Exchange rate is required', 400);
      }

      const currency = await CurrencyService.updateExchangeRate(code.toUpperCase(), rate);
      return ResponseUtil.success(res, currency);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Activate/deactivate currency (admin only)
   * PATCH /api/currency/:code/active
   */
  static async setActive(req: Request, res: Response): Promise<Response> {
    try {
      const { code } = req.params;
      const { isActive } = req.body;

      if (typeof isActive !== 'boolean') {
        return ResponseUtil.error(res, 'isActive must be a boolean', 400);
      }

      const currency = await CurrencyService.setActive(code.toUpperCase(), isActive);
      return ResponseUtil.success(res, currency);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Delete currency (admin only)
   * DELETE /api/currency/:code
   */
  static async deleteCurrency(req: Request, res: Response): Promise<Response> {
    try {
      const { code } = req.params;
      await CurrencyService.deleteCurrency(code.toUpperCase());
      return ResponseUtil.success(res, { message: 'Currency deleted successfully' });
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Convert currency
   * POST /api/currency/convert
   */
  static async convertCurrency(req: Request, res: Response): Promise<Response> {
    try {
      const { amount, fromCurrency, toCurrency } = req.body;

      if (!amount || !fromCurrency || !toCurrency) {
        return ResponseUtil.error(res, 'amount, fromCurrency, and toCurrency are required', 400);
      }

      const conversion = await CurrencyService.convertCurrency(
        amount,
        fromCurrency.toUpperCase(),
        toCurrency.toUpperCase()
      );

      return ResponseUtil.success(res, conversion);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Get exchange rates
   * GET /api/currency/rates
   */
  static async getExchangeRates(req: Request, res: Response): Promise<Response> {
    try {
      const baseCurrency = (req.query.base as string)?.toUpperCase() || 'ETB';
      const rates = await CurrencyService.getExchangeRates(baseCurrency);
      return ResponseUtil.success(res, rates);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Bulk update exchange rates (admin only)
   * POST /api/currency/bulk-update-rates
   */
  static async bulkUpdateRates(req: Request, res: Response): Promise<Response> {
    try {
      const { rates } = req.body;

      if (!Array.isArray(rates)) {
        return ResponseUtil.error(res, 'rates must be an array', 400);
      }

      const updatedCurrencies = await CurrencyService.bulkUpdateRates(rates);
      return ResponseUtil.success(res, updatedCurrencies);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }
}
