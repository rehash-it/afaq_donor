import { v4 as uuidv4 } from 'uuid';
import { Payment } from '../types';

/**
 * Mock payment database (in-memory storage)
 * In production, this would be replaced with actual database queries
 */
export class PaymentModel {
  private static payments: Payment[] = [];

  /**
   * Create a new payment
   */
  static async create(paymentData: Omit<Payment, 'id' | 'transactionId' | 'createdAt' | 'updatedAt'>): Promise<Payment> {
    const payment: Payment = {
      id: uuidv4(),
      transactionId: `TXN-${Date.now()}-${uuidv4().substring(0, 8)}`,
      ...paymentData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.payments.push(payment);
    return payment;
  }

  /**
   * Find payment by ID
   */
  static async findById(id: string): Promise<Payment | undefined> {
    return this.payments.find((payment) => payment.id === id);
  }

  /**
   * Find payment by transaction ID
   */
  static async findByTransactionId(transactionId: string): Promise<Payment | undefined> {
    return this.payments.find((payment) => payment.transactionId === transactionId);
  }

  /**
   * Find payments by donor ID
   */
  static async findByDonorId(donorId: string): Promise<Payment[]> {
    return this.payments.filter((payment) => payment.donorId === donorId);
  }

  /**
   * Find payments by campaign ID
   */
  static async findByCampaignId(campaignId: string): Promise<Payment[]> {
    return this.payments.filter((payment) => payment.campaignId === campaignId);
  }

  /**
   * Update payment status
   */
  static async updateStatus(
    id: string,
    status: Payment['status'],
    metadata?: Record<string, any>
  ): Promise<Payment | undefined> {
    const paymentIndex = this.payments.findIndex((payment) => payment.id === id);
    if (paymentIndex === -1) {
      return undefined;
    }

    this.payments[paymentIndex] = {
      ...this.payments[paymentIndex],
      status,
      metadata: {
        ...this.payments[paymentIndex].metadata,
        ...metadata,
      },
      updatedAt: new Date(),
    };

    return this.payments[paymentIndex];
  }

  /**
   * Get all payments (for admin purposes)
   */
  static async findAll(filters?: {
    status?: Payment['status'];
    currency?: string;
    paymentMethod?: Payment['paymentMethod'];
  }): Promise<Payment[]> {
    let filteredPayments = [...this.payments];

    if (filters?.status) {
      filteredPayments = filteredPayments.filter((p) => p.status === filters.status);
    }

    if (filters?.currency) {
      filteredPayments = filteredPayments.filter((p) => p.currency === filters.currency);
    }

    if (filters?.paymentMethod) {
      filteredPayments = filteredPayments.filter((p) => p.paymentMethod === filters.paymentMethod);
    }

    return filteredPayments;
  }

  /**
   * Get payment statistics
   */
  static async getStats(filters?: { donorId?: string; campaignId?: string }): Promise<{
    totalAmount: number;
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
  }> {
    let payments = [...this.payments];

    if (filters?.donorId) {
      payments = payments.filter((p) => p.donorId === filters.donorId);
    }

    if (filters?.campaignId) {
      payments = payments.filter((p) => p.campaignId === filters.campaignId);
    }

    const successful = payments.filter((p) => p.status === 'completed');
    const failed = payments.filter((p) => p.status === 'failed');

    return {
      totalAmount: successful.reduce((sum, p) => sum + p.amount, 0),
      totalTransactions: payments.length,
      successfulTransactions: successful.length,
      failedTransactions: failed.length,
    };
  }

  /**
   * Clear all payments (for testing purposes)
   */
  static clear(): void {
    this.payments = [];
  }
}
