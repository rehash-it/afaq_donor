import { Request, Response, NextFunction } from 'express';
import { ResponseUtil } from '../utils/response';

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): Response => {
  console.error('Error:', err);

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return ResponseUtil.validationError(res, err.message);
  }

  if (err.name === 'UnauthorizedError') {
    return ResponseUtil.unauthorized(res, err.message);
  }

  if (err.name === 'NotFoundError') {
    return ResponseUtil.notFound(res, err.message);
  }

  // Default to 500 server error
  return ResponseUtil.serverError(res, err.message);
};

/**
 * 404 handler for unknown routes
 */
export const notFoundHandler = (req: Request, res: Response): Response => {
  return ResponseUtil.notFound(res, `Route ${req.method} ${req.path} not found`);
};
