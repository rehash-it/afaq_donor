import { CurrencyModel } from '../models/currency.model';
import { Currency, CurrencyConversion } from '../types';
import { CurrencyUtil } from '../utils/currency';

export class CurrencyService {
  /**
   * Get all active currencies
   */
  static async getAllCurrencies(): Promise<Currency[]> {
    return CurrencyModel.findAll();
  }

  /**
   * Get currency by code
   */
  static async getCurrencyByCode(code: string): Promise<Currency> {
    const currency = await CurrencyModel.findByCode(code);
    if (!currency) {
      throw new Error(`Currency ${code} not found`);
    }
    return currency;
  }

  /**
   * Create or update a currency (admin only)
   */
  static async upsertCurrency(currencyData: Currency): Promise<Currency> {
    // Validate exchange rate
    if (currencyData.exchangeRate <= 0) {
      throw new Error('Exchange rate must be greater than 0');
    }

    // Validate currency code format
    if (!/^[A-Z]{3}$/.test(currencyData.code)) {
      throw new Error('Currency code must be 3 uppercase letters');
    }

    return CurrencyModel.upsert(currencyData);
  }

  /**
   * Update exchange rate for a currency (admin only)
   */
  static async updateExchangeRate(code: string, newRate: number): Promise<Currency> {
    if (newRate <= 0) {
      throw new Error('Exchange rate must be greater than 0');
    }

    const currency = await CurrencyModel.updateExchangeRate(code, newRate);
    if (!currency) {
      throw new Error(`Currency ${code} not found`);
    }

    return currency;
  }

  /**
   * Activate or deactivate a currency (admin only)
   */
  static async setActive(code: string, isActive: boolean): Promise<Currency> {
    // Don't allow deactivating the base currency (ETB)
    if (code === 'ETB' && !isActive) {
      throw new Error('Cannot deactivate the base currency (ETB)');
    }

    const currency = await CurrencyModel.setActive(code, isActive);
    if (!currency) {
      throw new Error(`Currency ${code} not found`);
    }

    return currency;
  }

  /**
   * Delete a currency (admin only)
   */
  static async deleteCurrency(code: string): Promise<boolean> {
    // Don't allow deleting the base currency
    if (code === 'ETB') {
      throw new Error('Cannot delete the base currency (ETB)');
    }

    const deleted = await CurrencyModel.delete(code);
    if (!deleted) {
      throw new Error(`Currency ${code} not found`);
    }

    return true;
  }

  /**
   * Convert amount between currencies
   */
  static async convertCurrency(
    amount: number,
    fromCurrencyCode: string,
    toCurrencyCode: string
  ): Promise<CurrencyConversion> {
    const fromCurrency = await CurrencyModel.findByCode(fromCurrencyCode);
    if (!fromCurrency) {
      throw new Error(`Currency ${fromCurrencyCode} not found`);
    }

    const toCurrency = await CurrencyModel.findByCode(toCurrencyCode);
    if (!toCurrency) {
      throw new Error(`Currency ${toCurrencyCode} not found`);
    }

    return CurrencyUtil.convertCurrency(amount, fromCurrency, toCurrency);
  }

  /**
   * Get exchange rates for all currencies relative to a base currency
   */
  static async getExchangeRates(baseCurrency: string = 'ETB'): Promise<{
    baseCurrency: string;
    rates: Record<string, number>;
    timestamp: string;
  }> {
    const allCurrencies = await CurrencyModel.findAll();
    const base = await CurrencyModel.findByCode(baseCurrency);

    if (!base) {
      throw new Error(`Base currency ${baseCurrency} not found`);
    }

    const rates: Record<string, number> = {};

    for (const currency of allCurrencies) {
      if (currency.code !== baseCurrency) {
        // Calculate rate relative to base currency
        rates[currency.code] = currency.exchangeRate / base.exchangeRate;
      }
    }

    return {
      baseCurrency,
      rates,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Bulk update exchange rates (admin only)
   */
  static async bulkUpdateRates(rates: Array<{ code: string; rate: number }>): Promise<Currency[]> {
    const updatedCurrencies: Currency[] = [];

    for (const { code, rate } of rates) {
      try {
        const currency = await this.updateExchangeRate(code, rate);
        updatedCurrencies.push(currency);
      } catch (error) {
        console.error(`Failed to update rate for ${code}:`, error);
      }
    }

    return updatedCurrencies;
  }

  /**
   * Reset currencies to default (for testing)
   */
  static resetToDefault(): void {
    CurrencyModel.reset();
  }
}
