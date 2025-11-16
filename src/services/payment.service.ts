import { PaymentModel } from '../models/payment.model';
import { CurrencyModel } from '../models/currency.model';
import { TelebirrService } from './telebirr.service';
import { Payment, PaymentRequest, TelebirrWebhookPayload } from '../types';
import { CurrencyUtil } from '../utils/currency';
import { config } from '../config/env';

export class PaymentService {
  /**
   * Create a new payment
   */
  static async createPayment(data: PaymentRequest): Promise<Payment> {
    // Validate currency
    const currency = await CurrencyModel.findByCode(data.currency);
    if (!currency) {
      throw new Error(`Currency ${data.currency} is not supported`);
    }

    // Convert amount to ETB if needed (Telebirr only accepts ETB)
    let amountInETB = data.amount;
    if (data.currency !== 'ETB') {
      const etbCurrency = await CurrencyModel.findByCode('ETB');
      if (!etbCurrency) {
        throw new Error('Base currency ETB not found');
      }

      const conversion = CurrencyUtil.convertCurrency(data.amount, currency, etbCurrency);
      amountInETB = conversion.convertedAmount;
    }

    // Create payment record
    const payment = await PaymentModel.create({
      amount: data.amount,
      currency: data.currency,
      status: 'pending',
      paymentMethod: 'telebirr',
      donorId: data.donorId,
      campaignId: data.campaignId,
      description: data.description,
      metadata: {
        ...data.metadata,
        amountInETB,
        originalCurrency: data.currency,
      },
    });

    // Initialize Telebirr payment
    const telebirrResponse = await TelebirrService.initializePayment(
      amountInETB,
      payment.transactionId,
      data.description || 'Donation Payment'
    );

    if (!telebirrResponse.success) {
      // Update payment status to failed
      await PaymentModel.updateStatus(payment.id, 'failed', {
        error: telebirrResponse.error,
      });

      throw new Error(
        telebirrResponse.error?.message || 'Failed to initialize payment with Telebirr'
      );
    }

    // Update payment with Telebirr data
    await PaymentModel.updateStatus(payment.id, 'processing', {
      telebirrPrepayId: telebirrResponse.data?.prepayId,
      telebirrRawRequest: telebirrResponse.data?.rawRequest,
    });

    // Fetch updated payment
    const updatedPayment = await PaymentModel.findById(payment.id);
    if (!updatedPayment) {
      throw new Error('Failed to retrieve payment after update');
    }

    return updatedPayment;
  }

  /**
   * Get payment by ID
   */
  static async getPaymentById(paymentId: string): Promise<Payment> {
    const payment = await PaymentModel.findById(paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }
    return payment;
  }

  /**
   * Get payment by transaction ID
   */
  static async getPaymentByTransactionId(transactionId: string): Promise<Payment> {
    const payment = await PaymentModel.findByTransactionId(transactionId);
    if (!payment) {
      throw new Error('Payment not found');
    }
    return payment;
  }

  /**
   * Get payments by donor ID
   */
  static async getPaymentsByDonorId(donorId: string): Promise<Payment[]> {
    return PaymentModel.findByDonorId(donorId);
  }

  /**
   * Get payments by campaign ID
   */
  static async getPaymentsByCampaignId(campaignId: string): Promise<Payment[]> {
    return PaymentModel.findByCampaignId(campaignId);
  }

  /**
   * Process Telebirr webhook callback
   */
  static async processTelebirrWebhook(payload: TelebirrWebhookPayload): Promise<Payment> {
    // Process the webhook
    const result = TelebirrService.processWebhookCallback(payload);

    if (!result.isValid) {
      throw new Error('Invalid webhook signature');
    }

    // Find payment by transaction ID
    const payment = await PaymentModel.findByTransactionId(payload.outTradeNo);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Update payment status
    const updatedPayment = await PaymentModel.updateStatus(payment.id, result.status, {
      telebirrTradeNo: result.transactionId,
      telebirrBuyerId: payload.buyerId,
      telebirrNotifyTime: payload.notifyTime,
      telebirrTradeStatus: payload.tradeStatus,
    });

    if (!updatedPayment) {
      throw new Error('Failed to update payment status');
    }

    return updatedPayment;
  }

  /**
   * Verify payment status with Telebirr
   */
  static async verifyPaymentStatus(paymentId: string): Promise<Payment> {
    const payment = await PaymentModel.findById(paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Query Telebirr for current status
    const statusResult = await TelebirrService.queryPaymentStatus(payment.transactionId);

    if (statusResult.success && statusResult.status) {
      const updatedPayment = await PaymentModel.updateStatus(payment.id, statusResult.status, {
        telebirrQueryData: statusResult.data,
        lastVerifiedAt: new Date().toISOString(),
      });

      if (!updatedPayment) {
        throw new Error('Failed to update payment status');
      }

      return updatedPayment;
    }

    return payment;
  }

  /**
   * Cancel a payment
   */
  static async cancelPayment(paymentId: string, userId: string): Promise<Payment> {
    const payment = await PaymentModel.findById(paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Verify user owns this payment
    if (payment.donorId !== userId) {
      throw new Error('Unauthorized to cancel this payment');
    }

    // Can only cancel pending or processing payments
    if (!['pending', 'processing'].includes(payment.status)) {
      throw new Error(`Cannot cancel payment with status: ${payment.status}`);
    }

    // Cancel with Telebirr
    const cancelled = await TelebirrService.cancelPayment(payment.transactionId);

    if (!cancelled) {
      throw new Error('Failed to cancel payment with Telebirr');
    }

    // Update payment status
    const updatedPayment = await PaymentModel.updateStatus(payment.id, 'cancelled', {
      cancelledAt: new Date().toISOString(),
      cancelledBy: userId,
    });

    if (!updatedPayment) {
      throw new Error('Failed to update payment status');
    }

    return updatedPayment;
  }

  /**
   * Get payment statistics
   */
  static async getPaymentStats(filters?: { donorId?: string; campaignId?: string }): Promise<{
    totalAmount: number;
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
  }> {
    return PaymentModel.getStats(filters);
  }

  /**
   * Refund a payment
   */
  static async refundPayment(
    paymentId: string,
    refundAmount: number,
    refundReason?: string
  ): Promise<Payment> {
    const payment = await PaymentModel.findById(paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Can only refund completed payments
    if (payment.status !== 'completed') {
      throw new Error('Can only refund completed payments');
    }

    // Validate refund amount
    if (refundAmount > payment.amount) {
      throw new Error('Refund amount cannot exceed payment amount');
    }

    // Process refund with Telebirr
    const refundResult = await TelebirrService.refundPayment(
      payment.transactionId,
      refundAmount,
      refundReason
    );

    if (!refundResult.success) {
      throw new Error('Failed to process refund with Telebirr');
    }

    // Update payment metadata
    const updatedPayment = await PaymentModel.updateStatus(payment.id, payment.status, {
      refundId: refundResult.refundId,
      refundAmount,
      refundReason,
      refundedAt: new Date().toISOString(),
    });

    if (!updatedPayment) {
      throw new Error('Failed to update payment after refund');
    }

    return updatedPayment;
  }
}
