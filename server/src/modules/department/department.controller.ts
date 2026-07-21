import { Request, Response } from 'express';
import prisma from '../../config/database';
import { AppError } from '../../utils/appError';
import asyncHandler from '../../utils/asyncHandler';

// Fetch all active departments (for public complaint dropdown and general listing)
export const getAllDepartments = asyncHandler(async (req: Request, res: Response) => {
  const departments = await prisma.department.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  res.status(200).json({
    success: true,
    data: departments,
  });
});

// Admin only: Create a new department
export const createDepartment = asyncHandler(async (req: Request, res: Response) => {
  const { name, code } = req.body;

  // Check if department code already exists
  const existingCode = await prisma.department.findUnique({
    where: { code },
  });

  if (existingCode) {
    throw new AppError(`Department code '${code}' already exists`, 409, 'CONFLICT');
  }

  // Check if name already exists
  const existingName = await prisma.department.findUnique({
    where: { name },
  });

  if (existingName) {
    throw new AppError(`Department name '${name}' already exists`, 409, 'CONFLICT');
  }

  const department = await prisma.department.create({
    data: { name, code },
  });

  res.status(201).json({
    success: true,
    data: department,
  });
});

// Admin only: Delete a department (Safeguards: cannot delete if complaints or active HODs exist)
export const deleteDepartment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const department = await prisma.department.findUnique({
    where: { id },
    include: {
      _count: {
        select: { complaints: true, users: true },
      },
    },
  });

  if (!department) {
    throw new AppError('Department not found', 404, 'NOT_FOUND');
  }

  if (department._count.complaints > 0) {
    throw new AppError('Cannot delete department: Submitted complaints are linked to it.', 400, 'BAD_REQUEST');
  }

  if (department._count.users > 0) {
    throw new AppError('Cannot delete department: Authenticated HOD accounts are assigned to it.', 400, 'BAD_REQUEST');
  }

  await prisma.department.delete({
    where: { id },
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'Department deleted successfully',
    },
  });
});

// Admin only: Fetch all departments (active and inactive)
export const getAdminDepartments = asyncHandler(async (req: Request, res: Response) => {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' },
  });

  res.status(200).json({
    success: true,
    data: departments,
  });
});

// Admin only: Update an existing department
export const updateDepartment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, code, isActive } = req.body;

  const department = await prisma.department.findUnique({
    where: { id },
  });

  if (!department) {
    throw new AppError('Department not found', 404, 'NOT_FOUND');
  }

  if (code && code !== department.code) {
    const existingCode = await prisma.department.findUnique({
      where: { code },
    });
    if (existingCode) {
      throw new AppError(`Department code '${code}' already exists`, 409, 'CONFLICT');
    }
  }

  if (name && name !== department.name) {
    const existingName = await prisma.department.findUnique({
      where: { name },
    });
    if (existingName) {
      throw new AppError(`Department name '${name}' already exists`, 409, 'CONFLICT');
    }
  }

  const updated = await prisma.department.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(code !== undefined ? { code } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  });

  res.status(200).json({
    success: true,
    data: updated,
  });
});

export default { getAllDepartments, getAdminDepartments, createDepartment, updateDepartment, deleteDepartment };
