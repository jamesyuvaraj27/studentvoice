import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../../config/database';
import { AppError } from '../../utils/appError';
import asyncHandler from '../../utils/asyncHandler';
import { signToken } from '../../utils/jwt';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { username },
    include: { department: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid credentials', 401, 'AUTHENTICATION_ERROR');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401, 'AUTHENTICATION_ERROR');
  }

  const token = signToken({
    sub: user.id,
    role: user.role,
    departmentId: user.departmentId,
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  });

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        department: user.department ? {
          id: user.department.id,
          name: user.department.name,
          code: user.department.code
        } : null,
      },
    },
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', 401, 'AUTHENTICATION_ERROR');
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { department: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('User not found or inactive', 404, 'NOT_FOUND');
  }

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
    token = signToken({
      sub: user.id,
      role: user.role,
      departmentId: user.departmentId,
    });
  }

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        department: user.department ? {
          id: user.department.id,
          name: user.department.name,
          code: user.department.code
        } : null,
      },
    },
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Unauthenticated', 401, 'AUTHENTICATION_ERROR');
  }

  const { oldPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
  });

  if (!user) {
    throw new AppError('User not found', 404, 'NOT_FOUND');
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Incorrect current password', 400, 'BAD_REQUEST');
  }

  const hashedNewPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashedNewPassword },
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'Password changed successfully',
    },
  });
});
export default { login, getMe, changePassword };
