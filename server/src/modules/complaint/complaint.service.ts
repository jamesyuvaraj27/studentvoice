import { Prisma, Status, Priority, IssueType, StudentYear } from '@prisma/client';
import prisma from '../../config/database';
import { AppError } from '../../utils/appError';
import { verifyCaptcha } from '../captcha/captcha.service';

interface ComplaintSubmission {
  departmentId: string;
  issueType: IssueType;
  priority: Priority;
  year: StudentYear;
  complaintText: string;
  captchaId: string;
  captchaAnswer: string;
}

interface ComplaintFilters {
  role: 'ADMIN' | 'HOD';
  tokenDepartmentId: string | null;
  departmentId?: string;
  status?: Status;
  priority?: Priority;
  issueType?: IssueType;
  year?: StudentYear;
  startDate?: string;
  endDate?: string;
  search?: string;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

// 1. Submit Anonymous Complaint
export const submitComplaint = async (data: ComplaintSubmission) => {
  // Verify CAPTCHA
  const isCaptchaValid = verifyCaptcha(data.captchaId, data.captchaAnswer);
  if (!isCaptchaValid) {
    throw new AppError('Incorrect CAPTCHA answer, please try again', 400, 'CAPTCHA_FAILED');
  }

  // Ensure department is active
  const department = await prisma.department.findUnique({
    where: { id: data.departmentId },
  });

  if (!department || !department.isActive) {
    throw new AppError('Selected department is invalid or inactive', 400, 'BAD_REQUEST');
  }

  // Create Complaint record without student identity logging
  const complaint = await prisma.complaint.create({
    data: {
      departmentId: data.departmentId,
      issueType: data.issueType,
      priority: data.priority,
      year: data.year,
      complaintText: data.complaintText,
      status: Status.NEW,
    },
  });

  return complaint;
};

// 2. Fetch Paginated & Filtered Complaints
export const getComplaints = async (filters: ComplaintFilters) => {
  const where: Prisma.ComplaintWhereInput = {};

  // Enforce HOD role scoping (cannot view other departments)
  if (filters.role === 'HOD') {
    if (!filters.tokenDepartmentId) {
      throw new AppError('HOD user is not associated with any department', 403, 'AUTHORIZATION_ERROR');
    }
    where.departmentId = filters.tokenDepartmentId;
  } else if (filters.role === 'ADMIN' && filters.departmentId) {
    // Admins can filter by department optionally
    where.departmentId = filters.departmentId;
  }

  // Apply filters
  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.priority) {
    where.priority = filters.priority;
  }
  if (filters.issueType) {
    where.issueType = filters.issueType;
  }
  if (filters.year) {
    where.year = filters.year;
  }

  // Date Range Filtering
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      start.setHours(0, 0, 0, 0);
      where.createdAt.gte = start;
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  // Search keyword in complaint description (case-insensitive)
  if (filters.search) {
    where.complaintText = {
      contains: filters.search,
      mode: 'insensitive',
    };
  }

  // Pagination bounds
  const skip = (filters.page - 1) * filters.limit;
  const take = filters.limit;

  // Sorting
  const allowedSortFields = ['createdAt', 'priority', 'status'];
  const sortByField = allowedSortFields.includes(filters.sortBy) ? filters.sortBy : 'createdAt';

  const [complaints, total] = await prisma.$transaction([
    prisma.complaint.findMany({
      where,
      skip,
      take,
      orderBy: {
        [sortByField]: filters.sortOrder,
      },
      include: {
        department: {
          select: {
            name: true,
            code: true,
          },
        },
      },
    }),
    prisma.complaint.count({ where }),
  ]);

  const totalPages = Math.ceil(total / filters.limit);

  return {
    complaints,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
    },
  };
};

// 3. Update Complaint Status (Strict transition ordering)
export const updateComplaintStatus = async (
  id: string,
  newStatus: Status,
  role: 'ADMIN' | 'HOD',
  tokenDepartmentId: string | null
) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id },
  });

  if (!complaint) {
    throw new AppError('Complaint not found', 404, 'NOT_FOUND');
  }

  // Enforce HOD scoping
  if (role === 'HOD' && complaint.departmentId !== tokenDepartmentId) {
    throw new AppError('You can only manage complaints within your department', 403, 'AUTHORIZATION_ERROR');
  }

  // Status transitions: NEW -> UNDER_REVIEW -> ASSIGNED -> RESOLVED -> ARCHIVED
  const transitions: Record<Status, Status | null> = {
    [Status.NEW]: Status.UNDER_REVIEW,
    [Status.UNDER_REVIEW]: Status.ASSIGNED,
    [Status.ASSIGNED]: Status.RESOLVED,
    [Status.RESOLVED]: Status.ARCHIVED,
    [Status.ARCHIVED]: null, // Terminal state
  };

  const nextAllowedStatus = transitions[complaint.status];

  // Restrict backward or skip transitions (only next sequential state allowed)
  if (!nextAllowedStatus || nextAllowedStatus !== newStatus) {
    throw new AppError(
      `Invalid status transition: Cannot change status from ${complaint.status} directly to ${newStatus}.`,
      400,
      'BAD_REQUEST'
    );
  }

  const updatedComplaint = await prisma.complaint.update({
    where: { id },
    data: { status: newStatus },
    include: { department: { select: { name: true, code: true } } },
  });

  return updatedComplaint;
};

// 4. Archive Complaint (HOD Shortcut, but follows transition rule)
export const archiveComplaint = async (id: string, role: 'ADMIN' | 'HOD', tokenDepartmentId: string | null) => {
  // To archive, complaint status must be RESOLVED. We trigger status update to ARCHIVED.
  return updateComplaintStatus(id, Status.ARCHIVED, role, tokenDepartmentId);
};

// 5. Permanent Delete (Admin only)
export const deleteComplaint = async (id: string) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id },
  });

  if (!complaint) {
    throw new AppError('Complaint not found', 404, 'NOT_FOUND');
  }

  await prisma.complaint.delete({
    where: { id },
  });

  return true;
};

export const bulkDeleteComplaints = async (ids: string[]) => {
  await prisma.complaint.deleteMany({
    where: {
      id: { in: ids },
    },
  });
  return true;
};

// 6. Get Dashboard Stats
export const getDashboardStats = async (role: 'ADMIN' | 'HOD', tokenDepartmentId: string | null) => {
  const where: Prisma.ComplaintWhereInput = {};

  if (role === 'HOD') {
    if (!tokenDepartmentId) {
      throw new AppError('HOD is not associated with any department', 403, 'AUTHORIZATION_ERROR');
    }
    where.departmentId = tokenDepartmentId;
  }

  // Get Today's complaints start timestamp
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    total,
    resolved,
    pending,
    today,
    urgent,
  ] = await prisma.$transaction([
    // Total count
    prisma.complaint.count({ where }),
    // Resolved count
    prisma.complaint.count({
      where: {
        ...where,
        status: Status.RESOLVED,
      },
    }),
    // Pending (New + Under Review + Assigned)
    prisma.complaint.count({
      where: {
        ...where,
        status: {
          in: [Status.NEW, Status.UNDER_REVIEW, Status.ASSIGNED],
        },
      },
    }),
    // Today's complaints count
    prisma.complaint.count({
      where: {
        ...where,
        createdAt: {
          gte: todayStart,
        },
      },
    }),
    // Urgent unresolved count (Urgent priority and not in terminal states)
    prisma.complaint.count({
      where: {
        ...where,
        priority: Priority.URGENT,
        status: {
          in: [Status.NEW, Status.UNDER_REVIEW, Status.ASSIGNED],
        },
      },
    }),
  ]);

  return {
    todayComplaints: today,
    totalComplaints: total,
    resolvedComplaints: resolved,
    pendingComplaints: pending,
    urgentComplaints: urgent,
  };
};

export default {
  submitComplaint,
  getComplaints,
  updateComplaintStatus,
  archiveComplaint,
  deleteComplaint,
  bulkDeleteComplaints,
  getDashboardStats,
};
