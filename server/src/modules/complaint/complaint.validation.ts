import { z } from 'zod';
import { IssueType, Priority, Status, StudentYear } from '@prisma/client';

export const submitComplaintSchema = z.object({
  body: z.object({
    departmentId: z.string({ required_error: 'Department is required' }).uuid('Invalid department reference'),
    issueType: z.nativeEnum(IssueType, { errorMap: () => ({ message: 'Invalid issue type selected' }) }),
    priority: z.nativeEnum(Priority, { errorMap: () => ({ message: 'Invalid priority level selected' }) }).default(Priority.MEDIUM),
    year: z.nativeEnum(StudentYear, { errorMap: () => ({ message: 'Please select student year' }) }),
    complaintText: z.string({ required_error: 'Complaint text is required' })
      .min(50, 'Complaint description must be at least 50 characters')
      .max(1000, 'Complaint description cannot exceed 1000 characters')
      .trim(),
    captchaId: z.string({ required_error: 'CAPTCHA session ID is required' }).uuid('Invalid CAPTCHA reference'),
    captchaAnswer: z.string({ required_error: 'CAPTCHA solution is required' }).trim(),
  }),
});

export const complaintFilterSchema = z.object({
  query: z.object({
    page: z.string().optional().default('1').transform((val) => Math.max(1, parseInt(val, 10))),
    limit: z.string().optional().default('20').transform((val) => Math.min(100, Math.max(1, parseInt(val, 10)))),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    departmentId: z.string().uuid().optional(),
    issueType: z.nativeEnum(IssueType).optional(),
    priority: z.nativeEnum(Priority).optional(),
    status: z.nativeEnum(Status).optional(),
    year: z.nativeEnum(StudentYear).optional(),
    search: z.string().optional(),
    sortBy: z.string().optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const updateStatusSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'Complaint ID is required' }).uuid('Invalid complaint reference'),
  }),
  body: z.object({
    status: z.nativeEnum(Status, { errorMap: () => ({ message: 'Invalid complaint status selected' }) }),
  }),
});

export const bulkDeleteComplaintsSchema = z.object({
  body: z.object({
    ids: z.array(z.string().uuid('Invalid complaint reference')).min(1, 'At least one complaint ID is required'),
  }),
});
