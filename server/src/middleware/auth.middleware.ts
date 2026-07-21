import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/appError';
import prisma from '../config/database';
import asyncHandler from '../utils/asyncHandler';
import '../types'; // Ensure types are loaded

export const authMiddleware = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  let token = '';
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, c) => {
      const [name, val] = c.trim().split('=');
      if (name && val) {
        acc[name] = decodeURIComponent(val);
      }
      return acc;
    }, {} as Record<string, string>);
    token = cookies['token'] || '';
  }

  if (!token) {
    throw new AppError('Authentication token is missing or invalid', 401, 'AUTHENTICATION_ERROR');
  }

  try {
    const decoded = verifyToken(token);
    
    // Verify user exists and is active in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: { id: true, username: true, role: true, departmentId: true, isActive: true },
    });

    if (!user || !user.isActive) {
      throw new AppError('User account is inactive or does not exist', 401, 'AUTHENTICATION_ERROR');
    }

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      departmentId: user.departmentId,
    };

    next();
  } catch (err: any) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError('Token verification failed or has expired', 401, 'AUTHENTICATION_ERROR');
  }
});

export default authMiddleware;
