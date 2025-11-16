import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { config } from '../config/env';
import { TelebirrPaymentData, TelebirrPaymentResponse, TelebirrWebhookPayload } from '../types';

export class TelebirrService {
  /**
   * Initialize a Telebirr payment
   */
  static async initializePayment(
    amount: number,
    outTradeNo: string,
    subject: string,
    notifyUrl?: string
  ): Promise<TelebirrPaymentResponse> {
    try {
      // In MOCK mode, simulate Telebirr API response
      if (config.mockMode) {
        return this.mockInitializePayment(amount, outTradeNo, subject);
      }

      // Real Telebirr integration would go here
      const paymentData: TelebirrPaymentData = {
        outTradeNo,
        subject,
        totalAmount: amount.toFixed(2),
        notifyUrl: notifyUrl || config.telebirr.notifyUrl,
        nonce: uuidv4(),
        appId: config.telebirr.appId,
        timeoutExpress: '30m',
      };

      // Sign the request
      const signature = this.signRequest(paymentData);

      // Make API call to Telebirr
      // const response = await axios.post(`${config.telebirr.apiUrl}/payment/create`, {
      //   ...paymentData,
      //   sign: signature,
      // });

      // Return mock response for now
      return {
        success: true,
        data: {
          prepayId: `PREPAY-${uuidv4()}`,
          rawRequest: JSON.stringify(paymentData),
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'TELEBIRR_ERROR',
          message: error.message || 'Failed to initialize payment',
        },
      };
    }
  }

  /**
   * Mock payment initialization (for development)
   */
  private static mockInitializePayment(
    amount: number,
    outTradeNo: string,
    subject: string
  ): TelebirrPaymentResponse {
    // Simulate successful payment initialization
    return {
      success: true,
      data: {
        prepayId: `MOCK-PREPAY-${uuidv4()}`,
        rawRequest: JSON.stringify({
          outTradeNo,
          subject,
          totalAmount: amount.toFixed(2),
          appId: config.telebirr.appId,
          nonce: uuidv4(),
        }),
      },
    };
  }

  /**
   * Verify Telebirr webhook signature
   */
  static verifyWebhookSignature(payload: TelebirrWebhookPayload): boolean {
    if (config.mockMode) {
      // In mock mode, always return true
      return true;
    }

    try {
      const { sign, ...dataToVerify } = payload;

      // Create signature from payload data
      const calculatedSign = this.signRequest(dataToVerify);

      return calculatedSign === sign;
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign a request using app key
   */
  private static signRequest(data: any): string {
    // Sort keys alphabetically
    const sortedKeys = Object.keys(data).sort();

    // Create string to sign
    const stringToSign = sortedKeys
      .map((key) => `${key}=${data[key]}`)
      .join('&');

    // Add app key
    const stringWithKey = `${stringToSign}&key=${config.telebirr.appKey}`;

    // Create signature using SHA256
    const signature = crypto
      .createHash('sha256')
      .update(stringWithKey)
      .digest('hex')
      .toUpperCase();

    return signature;
  }

  /**
   * Query payment status from Telebirr
   */
  static async queryPaymentStatus(outTradeNo: string): Promise<{
    success: boolean;
    status?: 'pending' | 'completed' | 'failed';
    data?: any;
  }> {
    if (config.mockMode) {
      // Mock successful payment after a delay
      return {
        success: true,
        status: 'completed',
        data: {
          outTradeNo,
          tradeNo: `TELEBIRR-${Date.now()}`,
          totalAmount: '100.00',
          tradeStatus: 'TRADE_SUCCESS',
        },
      };
    }

    // Real Telebirr query implementation would go here
    return {
      success: false,
    };
  }

  /**
   * Process webhook callback from Telebirr
   */
  static processWebhookCallback(payload: TelebirrWebhookPayload): {
    isValid: boolean;
    status: 'completed' | 'failed' | 'pending';
    transactionId: string;
  } {
    // Verify signature
    const isValid = this.verifyWebhookSignature(payload);

    if (!isValid) {
      return {
        isValid: false,
        status: 'failed',
        transactionId: payload.outTradeNo,
      };
    }

    // Map Telebirr status to our status
    let status: 'completed' | 'failed' | 'pending' = 'pending';

    switch (payload.tradeStatus) {
      case 'TRADE_SUCCESS':
        status = 'completed';
        break;
      case 'TRADE_CLOSED':
      case 'TRADE_FAILED':
        status = 'failed';
        break;
      default:
        status = 'pending';
    }

    return {
      isValid: true,
      status,
      transactionId: payload.tradeNo,
    };
  }

  /**
   * Cancel a Telebirr payment
   */
  static async cancelPayment(outTradeNo: string): Promise<boolean> {
    if (config.mockMode) {
      return true;
    }

    // Real cancellation implementation would go here
    return false;
  }

  /**
   * Refund a Telebirr payment
   */
  static async refundPayment(
    outTradeNo: string,
    refundAmount: number,
    refundReason?: string
  ): Promise<{ success: boolean; refundId?: string }> {
    if (config.mockMode) {
      return {
        success: true,
        refundId: `REFUND-${uuidv4()}`,
      };
    }

    // Real refund implementation would go here
    return {
      success: false,
    };
  }
}
