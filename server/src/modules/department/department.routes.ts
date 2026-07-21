import { Router } from 'express';
import { getAllDepartments, getAdminDepartments, createDepartment, updateDepartment, deleteDepartment } from './department.controller';
import { createDepartmentSchema, updateDepartmentSchema } from './department.validation';
import validate from '../../middleware/validate.middleware';
import authMiddleware from '../../middleware/auth.middleware';
import roleMiddleware from '../../middleware/role.middleware';

const router = Router();

// Public route to populate form dropdowns (active only)
router.get('/', getAllDepartments);

// Admin-only routes
router.get('/admin', authMiddleware, roleMiddleware(['ADMIN']), getAdminDepartments);
router.post('/admin', authMiddleware, roleMiddleware(['ADMIN']), validate(createDepartmentSchema), createDepartment);
router.patch('/admin/:id', authMiddleware, roleMiddleware(['ADMIN']), validate(updateDepartmentSchema), updateDepartment);
router.delete('/admin/:id', authMiddleware, roleMiddleware(['ADMIN']), deleteDepartment);

export default router;
