import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { ResponseUtil } from '../utils/response';
import { PaymentRequest, TelebirrWebhookPayload } from '../types';

export class PaymentController {
  /**
   * Create a new payment
   * POST /api/payment/create
   */
  static async createPayment(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const data: PaymentRequest = {
        ...req.body,
        donorId: req.user.userId, // Use authenticated user ID
      };

      const payment = await PaymentService.createPayment(data);
      return ResponseUtil.success(res, payment, 201);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Get payment by ID
   * GET /api/payment/:id
   */
  static async getPayment(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const payment = await PaymentService.getPaymentById(id);

      // Check if user owns this payment or is admin
      if (
        req.user &&
        payment.donorId !== req.user.userId &&
        req.user.role !== 'admin'
      ) {
        return ResponseUtil.forbidden(res, 'Access denied to this payment');
      }

      return ResponseUtil.success(res, payment);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 404);
    }
  }

  /**
   * Get payments for current user
   * GET /api/payment/my-payments
   */
  static async getMyPayments(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const payments = await PaymentService.getPaymentsByDonorId(req.user.userId);
      return ResponseUtil.success(res, payments);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Get payments by campaign ID
   * GET /api/payment/campaign/:campaignId
   */
  static async getPaymentsByCampaign(req: Request, res: Response): Promise<Response> {
    try {
      const { campaignId } = req.params;
      const payments = await PaymentService.getPaymentsByCampaignId(campaignId);
      return ResponseUtil.success(res, payments);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Verify payment status
   * GET /api/payment/:id/verify
   */
  static async verifyPayment(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const payment = await PaymentService.verifyPaymentStatus(id);
      return ResponseUtil.success(res, payment);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Cancel payment
   * POST /api/payment/:id/cancel
   */
  static async cancelPayment(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const { id } = req.params;
      const payment = await PaymentService.cancelPayment(id, req.user.userId);
      return ResponseUtil.success(res, payment);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Process Telebirr webhook
   * POST /api/payment/webhook/telebirr
   */
  static async handleTelebirrWebhook(req: Request, res: Response): Promise<Response> {
    try {
      const payload: TelebirrWebhookPayload = req.body;

      const payment = await PaymentService.processTelebirrWebhook(payload);

      // Telebirr expects "success" response
      return res.send('success');
    } catch (error: any) {
      console.error('Telebirr webhook error:', error);
      return res.send('fail');
    }
  }

  /**
   * Get payment statistics
   * GET /api/payment/stats
   */
  static async getPaymentStats(req: Request, res: Response): Promise<Response> {
    try {
      const filters: any = {};

      // If not admin, only show stats for current user
      if (req.user && req.user.role !== 'admin') {
        filters.donorId = req.user.userId;
      }

      // Allow filtering by campaign
      if (req.query.campaignId) {
        filters.campaignId = req.query.campaignId as string;
      }

      const stats = await PaymentService.getPaymentStats(filters);
      return ResponseUtil.success(res, stats);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Refund payment (admin only)
   * POST /api/payment/:id/refund
   */
  static async refundPayment(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const { refundAmount, refundReason } = req.body;

      if (!refundAmount) {
        return ResponseUtil.error(res, 'Refund amount is required', 400);
      }

      const payment = await PaymentService.refundPayment(id, refundAmount, refundReason);
      return ResponseUtil.success(res, payment);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }
}
