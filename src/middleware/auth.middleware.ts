import { Request, Response, NextFunction } from 'express';
import { AuthUtil } from '../utils/auth';
import { ResponseUtil } from '../utils/response';
import { UserModel } from '../models/user.model';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: string;
      };
    }
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const token = AuthUtil.extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      return ResponseUtil.unauthorized(res, 'No token provided');
    }

    const decoded = AuthUtil.verifyToken(token);

    // Verify user still exists
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      return ResponseUtil.unauthorized(res, 'User not found');
    }

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error: any) {
    return ResponseUtil.unauthorized(res, error.message || 'Invalid token');
  }
};

/**
 * Middleware to check if user has admin role
 */
export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  if (!req.user) {
    return ResponseUtil.unauthorized(res, 'Authentication required');
  }

  if (req.user.role !== 'admin') {
    return ResponseUtil.forbidden(res, 'Admin access required');
  }

  next();
};

/**
 * Optional authentication - doesn't fail if no token provided
 */
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = AuthUtil.extractTokenFromHeader(req.headers.authorization);

    if (token) {
      const decoded = AuthUtil.verifyToken(token);
      const user = await UserModel.findById(decoded.userId);

      if (user) {
        req.user = {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        };
      }
    }
  } catch (error) {
    // Silently fail - authentication is optional
  }

  next();
};
