import { Router } from 'express';
import { getCaptcha } from './captcha.controller';

const router = Router();

router.get('/', getCaptcha);

export default router;
