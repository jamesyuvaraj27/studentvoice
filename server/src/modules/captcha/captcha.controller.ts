import { Request, Response } from 'express';
import { generateCaptcha } from './captcha.service';
import asyncHandler from '../../utils/asyncHandler';

export const getCaptcha = asyncHandler(async (req: Request, res: Response) => {
  const captcha = generateCaptcha();
  res.status(200).json({
    success: true,
    data: captcha,
  });
});

export default { getCaptcha };
