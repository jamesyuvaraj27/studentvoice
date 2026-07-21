import { z } from 'zod';

export const createAnnouncementSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' })
      .min(5, 'Title must be at least 5 characters')
      .max(200, 'Title cannot exceed 200 characters')
      .trim(),
    description: z.string({ required_error: 'Description is required' })
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description cannot exceed 2000 characters')
      .trim(),
    startDate: z.string({ required_error: 'Start date is required' })
      .datetime({ message: 'Start date must be a valid ISO datetime string' }),
    expiryDate: z.string({ required_error: 'Expiry date is required' })
      .datetime({ message: 'Expiry date must be a valid ISO datetime string' }),
  }).refine((data) => new Date(data.expiryDate) > new Date(data.startDate), {
    message: 'Expiry date must be after start date',
    path: ['expiryDate'],
  }),
});

export const updateAnnouncementSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'Announcement ID is required' }).uuid('Invalid announcement reference'),
  }),
  body: z.object({
    title: z.string().min(5, 'Title must be at least 5 characters').max(200).trim().optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').max(2000).trim().optional(),
    startDate: z.string().datetime().optional(),
    expiryDate: z.string().datetime().optional(),
    isActive: z.boolean().optional(),
  }).refine((data) => {
    if (data.startDate && data.expiryDate) {
      return new Date(data.expiryDate) > new Date(data.startDate);
    }
    return true;
  }, {
    message: 'Expiry date must be after start date',
    path: ['expiryDate'],
  }),
});
