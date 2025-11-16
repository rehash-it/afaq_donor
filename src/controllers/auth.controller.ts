import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { ResponseUtil } from '../utils/response';
import { UserRegistrationDto, UserLoginDto } from '../types';

export class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  static async register(req: Request, res: Response): Promise<Response> {
    try {
      const data: UserRegistrationDto = req.body;
      const result = await AuthService.register(data);
      return ResponseUtil.success(res, result, 201);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  static async login(req: Request, res: Response): Promise<Response> {
    try {
      const data: UserLoginDto = req.body;
      const result = await AuthService.login(data);
      return ResponseUtil.success(res, result);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 401);
    }
  }

  /**
   * Refresh access token
   * POST /api/auth/refresh
   */
  static async refreshToken(req: Request, res: Response): Promise<Response> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return ResponseUtil.error(res, 'Refresh token is required', 400);
      }

      const result = await AuthService.refreshToken(refreshToken);
      return ResponseUtil.success(res, result);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 401);
    }
  }

  /**
   * Get current user profile
   * GET /api/auth/me
   */
  static async getCurrentUser(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const user = await AuthService.getCurrentUser(req.user.userId);
      return ResponseUtil.success(res, user);
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 404);
    }
  }

  /**
   * Verify user email
   * POST /api/auth/verify-email
   */
  static async verifyEmail(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return ResponseUtil.unauthorized(res);
      }

      const { verificationCode } = req.body;

      if (!verificationCode) {
        return ResponseUtil.error(res, 'Verification code is required', 400);
      }

      await AuthService.verifyEmail(req.user.userId, verificationCode);
      return ResponseUtil.success(res, { message: 'Email verified successfully' });
    } catch (error: any) {
      return ResponseUtil.error(res, error.message, 400);
    }
  }

  /**
   * Logout user (mock implementation)
   * POST /api/auth/logout
   */
  static async logout(req: Request, res: Response): Promise<Response> {
    // In production, you would invalidate the token here
    // For mock API, just return success
    return ResponseUtil.success(res, { message: 'Logged out successfully' });
  }
}
