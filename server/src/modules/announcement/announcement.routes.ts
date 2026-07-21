import { Router } from 'express';
import {
  getActiveAnnouncements,
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from './announcement.controller';
import { createAnnouncementSchema, updateAnnouncementSchema } from './announcement.validation';
import validate from '../../middleware/validate.middleware';
import authMiddleware from '../../middleware/auth.middleware';
import roleMiddleware from '../../middleware/role.middleware';

const router = Router();

// Public route to fetch current active notices
router.get('/active', getActiveAnnouncements);

// Protected routes (Admin & HOD shared)
router.get('/', authMiddleware, roleMiddleware(['ADMIN', 'HOD']), listAnnouncements);
router.post('/', authMiddleware, roleMiddleware(['ADMIN', 'HOD']), validate(createAnnouncementSchema), createAnnouncement);
router.patch('/:id', authMiddleware, roleMiddleware(['ADMIN', 'HOD']), validate(updateAnnouncementSchema), updateAnnouncement);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN', 'HOD']), deleteAnnouncement);

export default router;
