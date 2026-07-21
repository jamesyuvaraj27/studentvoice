import { z } from 'zod';

export const createDepartmentSchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'Department name is required' })
      .min(3, 'Department name must be at least 3 characters')
      .max(100, 'Department name cannot exceed 100 characters')
      .trim(),
    code: z.string({ required_error: 'Department code is required' })
      .min(2, 'Department code must be at least 2 characters')
      .max(10, 'Department code cannot exceed 10 characters')
      .toUpperCase()
      .trim(),
  }),
});

export const updateDepartmentSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'Department ID is required' }).uuid('Invalid department reference'),
  }),
  body: z.object({
    name: z.string()
      .min(3, 'Department name must be at least 3 characters')
      .max(100, 'Department name cannot exceed 100 characters')
      .trim()
      .optional(),
    code: z.string()
      .min(2, 'Department code must be at least 2 characters')
      .max(10, 'Department code cannot exceed 10 characters')
      .toUpperCase()
      .trim()
      .optional(),
    isActive: z.boolean().optional(),
  }),
});
