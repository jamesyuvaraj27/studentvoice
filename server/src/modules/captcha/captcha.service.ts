import crypto from 'crypto';
import svgCaptcha from 'svg-captcha';
import { AppError } from '../../utils/appError';

interface CaptchaData {
  answer: string;
  expiresAt: number;
}

// In-memory store for CAPTCHA challenges with a 5-minute TTL
const captchaStore = new Map<string, CaptchaData>();

// Periodic cleanup of expired CAPTCHAs
setInterval(() => {
  const now = Date.now();
  for (const [id, data] of captchaStore.entries()) {
    if (data.expiresAt < now) {
      captchaStore.delete(id);
    }
  }
}, 300000); // Clean every 5 minutes

export const generateCaptcha = () => {
  const captchaId = crypto.randomUUID();
  
  // Create a math expression CAPTCHA (e.g., "7 + 3")
  const cap = (svgCaptcha as any).createMathExpr({
    size: 4,
    noise: 2,
    color: true,
    background: '#1a1a2e', // Sleek dark background matching the premium UI
  });

  // Store the answer (TTL: 5 minutes)
  captchaStore.set(captchaId, {
    answer: cap.text, // The solution string
    expiresAt: Date.now() + 5 * 60 * 1000,
  });

  return {
    captchaId,
    captchaImage: cap.data, // SVG string
  };
};

export const verifyCaptcha = (captchaId: string, answer: string): boolean => {
  const data = captchaStore.get(captchaId);
  
  if (!data) {
    throw new AppError('CAPTCHA session has expired or is invalid', 400, 'CAPTCHA_FAILED');
  }

  // Delete the CAPTCHA after one verification attempt (single-use)
  captchaStore.delete(captchaId);

  if (data.expiresAt < Date.now()) {
    throw new AppError('CAPTCHA has expired', 400, 'CAPTCHA_FAILED');
  }

  // Normalize inputs (trim and check matching)
  return data.answer === answer.trim();
};

export default { generateCaptcha, verifyCaptcha };
