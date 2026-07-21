import { Router } from 'express';
import { login, getMe, changePassword } from './auth.controller';
import { loginSchema, changePasswordSchema } from './auth.validation';
import validate from '../../middleware/validate.middleware';
import authMiddleware from '../../middleware/auth.middleware';

const router = Router();

router.post('/login', validate(loginSchema), login);
router.get('/me', authMiddleware, getMe);
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.status(200).json({ success: true, data: { message: 'Logged out successfully' } });
});
router.patch('/change-password', authMiddleware, validate(changePasswordSchema), changePassword);

export default router;
