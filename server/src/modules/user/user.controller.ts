import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../../config/database';
import { AppError } from '../../utils/appError';
import asyncHandler from '../../utils/asyncHandler';

// Admin only: List all HOD accounts
export const listHods = asyncHandler(async (req: Request, res: Response) => {
  const hods = await prisma.user.findMany({
    where: { role: 'HOD' },
    select: {
      id: true,
      username: true,
      role: true,
      isActive: true,
      departmentId: true,
      createdAt: true,
      department: {
        select: {
          name: true,
          code: true,
        },
      },
    },
    orderBy: { username: 'asc' },
  });

  res.status(200).json({
    success: true,
    data: hods,
  });
});

// Admin only: Create a new HOD user account
export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const { username, password, departmentId } = req.body;

  // 1. Verify target department exists and is active
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
  });

  if (!department || !department.isActive) {
    throw new AppError('The selected department is invalid or inactive', 400, 'BAD_REQUEST');
  }

  // 2. Check if username is already taken
  const existingUsername = await prisma.user.findUnique({
    where: { username },
  });

  if (existingUsername) {
    throw new AppError(`Username '${username}' is already taken`, 409, 'CONFLICT');
  }

  // 3. Ensure the department does not already have an active HOD assigned
  const existingHod = await prisma.user.findFirst({
    where: {
      departmentId,
      role: 'HOD',
      isActive: true,
    },
  });

  if (existingHod) {
    throw new AppError(`Department '${department.code}' already has an active HOD assigned (${existingHod.username})`, 400, 'BAD_REQUEST');
  }

  // 4. Hash the password and save user record
  const hashedPassword = await bcrypt.hash(password, 12);

  const newUser = await prisma.user.create({
    data: {
      username,
      passwordHash: hashedPassword,
      role: 'HOD',
      departmentId,
      isActive: true,
    },
    select: {
      id: true,
      username: true,
      role: true,
      isActive: true,
      createdAt: true,
      department: {
        select: {
          name: true,
          code: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    data: newUser,
  });
});

// Admin only: Reset HOD password
export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user || user.role !== 'HOD') {
    throw new AppError('HOD account not found', 404, 'NOT_FOUND');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id },
    data: { passwordHash: hashedPassword },
  });

  res.status(200).json({
    success: true,
    data: {
      message: `Password for HOD '${user.username}' has been reset successfully`,
    },
  });
});

export default { listHods, createUser, resetPassword };
