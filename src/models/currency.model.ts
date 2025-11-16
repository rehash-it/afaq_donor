import { Currency } from '../types';

/**
 * Mock currency database (in-memory storage)
 * In production, this would be replaced with actual database queries
 */
export class CurrencyModel {
  private static currencies: Currency[] = [
    {
      code: 'ETB',
      name: 'Ethiopian Birr',
      symbol: 'Br',
      exchangeRate: 1.0, // Base currency
      isActive: true,
    },
    {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      exchangeRate: 0.018, // 1 ETB = 0.018 USD (approximate)
      isActive: true,
    },
    {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      exchangeRate: 0.017, // 1 ETB = 0.017 EUR (approximate)
      isActive: true,
    },
    {
      code: 'GBP',
      name: 'British Pound',
      symbol: '£',
      exchangeRate: 0.014, // 1 ETB = 0.014 GBP (approximate)
      isActive: true,
    },
  ];

  /**
   * Get all active currencies
   */
  static async findAll(): Promise<Currency[]> {
    return this.currencies.filter((c) => c.isActive);
  }

  /**
   * Get currency by code
   */
  static async findByCode(code: string): Promise<Currency | undefined> {
    return this.currencies.find((c) => c.code === code && c.isActive);
  }

  /**
   * Create or update a currency
   */
  static async upsert(currencyData: Currency): Promise<Currency> {
    const index = this.currencies.findIndex((c) => c.code === currencyData.code);

    if (index !== -1) {
      this.currencies[index] = currencyData;
      return this.currencies[index];
    }

    this.currencies.push(currencyData);
    return currencyData;
  }

  /**
   * Update exchange rate for a currency
   */
  static async updateExchangeRate(code: string, newRate: number): Promise<Currency | undefined> {
    const currency = this.currencies.find((c) => c.code === code);
    if (!currency) {
      return undefined;
    }

    currency.exchangeRate = newRate;
    return currency;
  }

  /**
   * Activate/deactivate a currency
   */
  static async setActive(code: string, isActive: boolean): Promise<Currency | undefined> {
    const currency = this.currencies.find((c) => c.code === code);
    if (!currency) {
      return undefined;
    }

    currency.isActive = isActive;
    return currency;
  }

  /**
   * Delete a currency
   */
  static async delete(code: string): Promise<boolean> {
    const initialLength = this.currencies.length;
    this.currencies = this.currencies.filter((c) => c.code !== code);
    return this.currencies.length < initialLength;
  }

  /**
   * Reset to default currencies (for testing)
   */
  static reset(): void {
    this.currencies = [
      {
        code: 'ETB',
        name: 'Ethiopian Birr',
        symbol: 'Br',
        exchangeRate: 1.0,
        isActive: true,
      },
      {
        code: 'USD',
        name: 'US Dollar',
        symbol: '$',
        exchangeRate: 0.018,
        isActive: true,
      },
      {
        code: 'EUR',
        name: 'Euro',
        symbol: '€',
        exchangeRate: 0.017,
        isActive: true,
      },
      {
        code: 'GBP',
        name: 'British Pound',
        symbol: '£',
        exchangeRate: 0.014,
        isActive: true,
      },
    ];
  }
}
