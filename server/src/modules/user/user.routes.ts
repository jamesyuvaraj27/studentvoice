import { Router } from 'express';
import { listHods, createUser, resetPassword } from './user.controller';
import { createUserSchema, resetPasswordSchema } from './user.validation';
import validate from '../../middleware/validate.middleware';
import authMiddleware from '../../middleware/auth.middleware';
import roleMiddleware from '../../middleware/role.middleware';

const router = Router();

// Secure all user management endpoints to Admin only
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

router.get('/', listHods);
router.post('/', validate(createUserSchema), createUser);
router.patch('/:id/reset-password', validate(resetPasswordSchema), resetPassword);

export default router;
