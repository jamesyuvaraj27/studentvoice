import { Request, Response } from 'express';
import prisma from '../../config/database';
import { AppError } from '../../utils/appError';
import asyncHandler from '../../utils/asyncHandler';

// Public: Get all active announcements (visible to students)
export const getActiveAnnouncements = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date();
  
  const announcements = await prisma.announcement.findMany({
    where: {
      isActive: true,
      startDate: { lte: now },
      expiryDate: { gt: now },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      creator: {
        select: {
          username: true,
          role: true,
          department: { select: { name: true, code: true } },
        },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: announcements,
  });
});

// Admin/HOD: List announcements (HODs get their own created ones, Admin gets all)
export const listAnnouncements = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user!;
  
  const where: any = {};
  if (user.role === 'HOD') {
    where.createdBy = user.id;
  }

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      creator: {
        select: {
          username: true,
          role: true,
          department: { select: { name: true, code: true } },
        },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: announcements,
  });
});

// Admin/HOD: Create an announcement
export const createAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, startDate, expiryDate } = req.body;
  const user = req.user!;

  const announcement = await prisma.announcement.create({
    data: {
      title,
      description,
      startDate: new Date(startDate),
      expiryDate: new Date(expiryDate),
      createdBy: user.id,
      isActive: true,
    },
  });

  res.status(201).json({
    success: true,
    data: announcement,
  });
});

// Admin/HOD: Update an announcement
export const updateAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, startDate, expiryDate, isActive } = req.body;
  const user = req.user!;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });

  if (!announcement) {
    throw new AppError('Announcement not found', 404, 'NOT_FOUND');
  }

  // Enforce HOD ownership check
  if (user.role === 'HOD' && announcement.createdBy !== user.id) {
    throw new AppError('You can only modify announcements created by you', 403, 'AUTHORIZATION_ERROR');
  }

  const updateData: any = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (startDate !== undefined) updateData.startDate = new Date(startDate);
  if (expiryDate !== undefined) updateData.expiryDate = new Date(expiryDate);
  if (isActive !== undefined) updateData.isActive = isActive;

  const updated = await prisma.announcement.update({
    where: { id },
    data: updateData,
  });

  res.status(200).json({
    success: true,
    data: updated,
  });
});

// Admin/HOD: Delete an announcement
export const deleteAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });

  if (!announcement) {
    throw new AppError('Announcement not found', 404, 'NOT_FOUND');
  }

  // Enforce HOD ownership check
  if (user.role === 'HOD' && announcement.createdBy !== user.id) {
    throw new AppError('You can only delete announcements created by you', 403, 'AUTHORIZATION_ERROR');
  }

  await prisma.announcement.delete({
    where: { id },
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'Announcement deleted successfully',
    },
  });
});

export default {
  getActiveAnnouncements,
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
