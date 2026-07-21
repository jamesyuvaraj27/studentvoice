import { Router } from 'express';
import {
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
} from './complaint.controller';
import { submitComplaintSchema, complaintFilterSchema, updateStatusSchema, bulkDeleteComplaintsSchema } from './complaint.validation';
import validate from '../../middleware/validate.middleware';
import authMiddleware from '../../middleware/auth.middleware';
import roleMiddleware from '../../middleware/role.middleware';

const router = Router();

// Public anonymous submission
router.post('/', validate(submitComplaintSchema), submit);

// Admin-scoped routes
router.get('/admin/stats', authMiddleware, roleMiddleware(['ADMIN']), getStatsAdmin);
router.get('/admin/export', authMiddleware, roleMiddleware(['ADMIN']), exportComplaintsAdmin);
router.get('/admin', authMiddleware, roleMiddleware(['ADMIN']), validate(complaintFilterSchema), listComplaintsAdmin);
router.delete('/admin/:id', authMiddleware, roleMiddleware(['ADMIN']), deleteComplaint);
router.delete('/admin', authMiddleware, roleMiddleware(['ADMIN']), validate(bulkDeleteComplaintsSchema), bulkDeleteComplaints);

// HOD-scoped routes
router.get('/hod/stats', authMiddleware, roleMiddleware(['HOD']), getStatsHod);
router.get('/hod/export', authMiddleware, roleMiddleware(['HOD']), exportComplaintsHod);
router.get('/hod', authMiddleware, roleMiddleware(['HOD']), validate(complaintFilterSchema), listComplaintsHod);
router.patch('/hod/:id/status', authMiddleware, roleMiddleware(['HOD']), validate(updateStatusSchema), updateStatus);
router.patch('/hod/:id/archive', authMiddleware, roleMiddleware(['HOD']), archive);

export default router;
