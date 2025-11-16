import { Currency, CurrencyConversion } from '../types';

export class CurrencyUtil {
  /**
   * Convert amount from one currency to another
   */
  static convertCurrency(
    amount: number,
    fromCurrency: Currency,
    toCurrency: Currency
  ): CurrencyConversion {
    // Convert to base currency (ETB) first, then to target currency
    const baseAmount = amount / fromCurrency.exchangeRate;
    const convertedAmount = baseAmount * toCurrency.exchangeRate;

    return {
      amount,
      fromCurrency: fromCurrency.code,
      toCurrency: toCurrency.code,
      convertedAmount: parseFloat(convertedAmount.toFixed(2)),
      exchangeRate: parseFloat((toCurrency.exchangeRate / fromCurrency.exchangeRate).toFixed(6)),
    };
  }

  /**
   * Format currency amount with symbol
   */
  static formatAmount(amount: number, currency: Currency): string {
    return `${currency.symbol}${amount.toFixed(2)}`;
  }

  /**
   * Validate currency code
   */
  static isValidCurrencyCode(code: string, currencies: Currency[]): boolean {
    return currencies.some((c) => c.code === code && c.isActive);
  }

  /**
   * Get currency by code
   */
  static getCurrencyByCode(code: string, currencies: Currency[]): Currency | undefined {
    return currencies.find((c) => c.code === code && c.isActive);
  }
}
