import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import logger from './utils/logger';
import errorHandler from './middleware/errorHandler.middleware';

// Import Route Modules
import authRoutes from './modules/auth/auth.routes';
import departmentRoutes from './modules/department/department.routes';
import captchaRoutes from './modules/captcha/captcha.routes';
import complaintRoutes from './modules/complaint/complaint.routes';
import announcementRoutes from './modules/announcement/announcement.routes';
import userRoutes from './modules/user/user.routes';

const app: Express = express();

// 1. Security Middlewares
app.use(helmet());

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// 2. Global Rate Limiter
const globalRateLimitWindow = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000; // default 1 min
const globalRateLimitMax = Number(process.env.RATE_LIMIT_MAX) || 10000;
const limiter = rateLimit({
  windowMs: globalRateLimitWindow,
  max: globalRateLimitMax,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests from this IP, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// 3. Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Custom Structured Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  
  // Log request start (excluding sensitive fields like password)
  const logData: Record<string, any> = {
    method: req.method,
    url: req.originalUrl,
  };
  
  logger.info(logData, 'Incoming request');

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info({
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: duration,
    }, 'Request completed');
  });

  next();
});

// 5. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/captcha', captchaRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/users', userRoutes);

// 6. 404 Route Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
  });
});

// 7. Global Error Handler
app.use(errorHandler);

export default app;
