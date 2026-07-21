import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import { Role } from '@prisma/client';

export const roleMiddleware = (allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTHENTICATION_ERROR'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Access denied: Insufficient privileges', 403, 'AUTHORIZATION_ERROR'));
    }

    next();
  };
};

export default roleMiddleware;
