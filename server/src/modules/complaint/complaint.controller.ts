import { Request, Response } from 'express';
import { Status, Priority, IssueType } from '@prisma/client';
import complaintService from './complaint.service';
import asyncHandler from '../../utils/asyncHandler';
import { AppError } from '../../utils/appError';
import { generateComplaintsExcel } from '../export/export.service';

// Public: Submit anonymous complaint
export const submit = asyncHandler(async (req: Request, res: Response) => {
  const { departmentId, issueType, priority, year, complaintText, captchaId, captchaAnswer } = req.body;

  const complaint = await complaintService.submitComplaint({
    departmentId,
    issueType,
    priority,
    year,
    complaintText,
    captchaId,
    captchaAnswer,
  });

  res.status(201).json({
    success: true,
    data: {
      message: 'Complaint submitted successfully',
      id: complaint.id,
    },
  });
});

// Admin only: List all complaints
export const listComplaintsAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, startDate, endDate, departmentId, issueType, priority, status, year, sortBy, sortOrder } = req.query as any;

  const result = await complaintService.getComplaints({
    role: 'ADMIN',
    tokenDepartmentId: null,
    departmentId,
    status,
    priority,
    issueType,
    year,
    startDate,
    endDate,
    search: req.query.search as string,
    page,
    limit,
    sortBy,
    sortOrder,
  });

  res.status(200).json({
    success: true,
    data: {
      data: result.complaints,
      meta: result.meta,
    },
  });
});

// HOD only: List department complaints
export const listComplaintsHod = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, startDate, endDate, issueType, priority, status, year, sortBy, sortOrder } = req.query as any;
  const user = req.user!;

  const result = await complaintService.getComplaints({
    role: 'HOD',
    tokenDepartmentId: user.departmentId,
    status,
    priority,
    issueType,
    year,
    startDate,
    endDate,
    search: req.query.search as string,
    page,
    limit,
    sortBy,
    sortOrder,
  });

  res.status(200).json({
    success: true,
    data: {
      data: result.complaints,
      meta: result.meta,
    },
  });
});

// HOD & Admin: Update status
export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = req.user!;

  const complaint = await complaintService.updateComplaintStatus(
    id,
    status as Status,
    user.role,
    user.departmentId
  );

  res.status(200).json({
    success: true,
    data: complaint,
  });
});

// HOD only: Archive complaint
export const archive = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user!;

  const complaint = await complaintService.archiveComplaint(
    id,
    user.role,
    user.departmentId
  );

  res.status(200).json({
    success: true,
    data: complaint,
  });
});

// Admin only: Delete complaint
export const deleteComplaint = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  await complaintService.deleteComplaint(id);

  res.status(200).json({
    success: true,
    data: {
      message: 'Complaint deleted permanently',
    },
  });
});

// Admin only: Bulk delete complaints
export const bulkDeleteComplaints = asyncHandler(async (req: Request, res: Response) => {
  const { ids } = req.body;

  await complaintService.bulkDeleteComplaints(ids);

  res.status(200).json({
    success: true,
    data: {
      message: 'Complaints deleted successfully',
    },
  });
});

// Admin only: Get dashboard stats
export const getStatsAdmin = asyncHandler(async (req: Request, res: Response) => {
  const stats = await complaintService.getDashboardStats('ADMIN', null);
  res.status(200).json({
    success: true,
    data: stats,
  });
});

// HOD only: Get department dashboard stats
export const getStatsHod = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user!;
  const stats = await complaintService.getDashboardStats('HOD', user.departmentId);
  res.status(200).json({
    success: true,
    data: stats,
  });
});

// Admin only: Export complaints to Excel
export const exportComplaintsAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, departmentId, issueType, priority, status, year } = req.query as any;

  const result = await complaintService.getComplaints({
    role: 'ADMIN',
    tokenDepartmentId: null,
    departmentId,
    status,
    priority,
    issueType,
    year,
    startDate,
    endDate,
    search: req.query.search as string,
    page: 1,
    limit: 100000,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const buffer = await generateComplaintsExcel(result.complaints);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="all_complaints.xlsx"');
  res.status(200).send(buffer);
});

// HOD only: Export department complaints to Excel
export const exportComplaintsHod = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, issueType, priority, status, year } = req.query as any;
  const user = req.user!;

  const result = await complaintService.getComplaints({
    role: 'HOD',
    tokenDepartmentId: user.departmentId,
    status,
    priority,
    issueType,
    year,
    startDate,
    endDate,
    search: req.query.search as string,
    page: 1,
    limit: 100000,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const buffer = await generateComplaintsExcel(result.complaints);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="department_complaints.xlsx"`);
  res.status(200).send(buffer);
});

export default {
  submit,
  listComplaintsAdmin,
  listComplaintsHod,
  updateStatus,
  archive,
  deleteComplaint,
  bulkDeleteComplaints,
  getStatsAdmin,
  getStatsHod,
  exportComplaintsAdmin,
  exportComplaintsHod,
};
