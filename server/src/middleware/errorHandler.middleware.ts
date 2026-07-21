import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import logger from '../utils/logger';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let errorCode = err.errorCode || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || [];

  const isPrismaError = (err.name && err.name.startsWith('Prisma')) ||
                        (err.message && err.message.toLowerCase().includes('prisma')) ||
                        (err.stack && err.stack.toLowerCase().includes('prisma')) ||
                        (err.code && err.code.startsWith('P2'));

  if (isPrismaError) {
    // Log the complete error only on the server
    logger.error({ err, path: req.path, method: req.method }, 'Prisma Database Error');

    // Return a generic production-safe message and database-error code
    statusCode = 500;
    errorCode = 'DATABASE_ERROR';
    message = 'An unexpected error occurred';

    // Map expected operational exceptions cleanly
    if (err.code === 'P2002') {
      statusCode = 409;
      errorCode = 'CONFLICT';
      const fields = (err.meta?.target as string[]) || [];
      message = fields.length > 0
        ? `Conflict: Duplicate value for unique field(s): ${fields.join(', ')}`
        : 'Conflict: A record with duplicate values already exists.';
    } else if (err.code === 'P2025') {
      statusCode = 404;
      errorCode = 'NOT_FOUND';
      message = 'Requested resource not found';
    }
  } else {
    // Log normal exceptions
    if (statusCode >= 500) {
      logger.error({ err, path: req.path, method: req.method }, 'Unhandled Exception');
    } else {
      logger.warn({ err: { message: err.message, errorCode, details }, path: req.path, method: req.method }, 'Operational Error');
    }
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: statusCode === 500 ? 'An unexpected error occurred' : message,
      ...(details.length > 0 ? { details } : {}),
      ...(process.env.NODE_ENV === 'development' && statusCode === 500 && !isPrismaError ? { stack: err.stack } : {}),
    },
  });
};
export default errorHandler;
