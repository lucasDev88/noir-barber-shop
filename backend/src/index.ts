import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { errorHandler, notFoundHandler } from './presentation/middleware/error.middleware';
import { authenticate, authorize } from './presentation/middleware/auth.middleware';
import { asyncHandler } from './presentation/middleware/async.handler';

import serviceRoutes from './presentation/routes/service.routes';
import professionalRoutes from './presentation/routes/professional.routes';
import appointmentRoutes from './presentation/routes/appointment.routes';
import authRoutes from './presentation/routes/auth.routes';
import paymentRoutes from './presentation/routes/payment.routes';

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const PORT_STRING = String(PORT);

// Security middleware - Helmet with CSP
const isProduction = process.env.NODE_ENV === 'production';
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      ...(isProduction ? { upgradeInsecureRequests: [] } : {}),
    },
  },
  hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  noSniff: true,
  xssFilter: true,
  frameguard: { action: 'deny' },
}));

// CORS origin validation - never allow '*' with credentials
const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void): void => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) {
      callback(null, true);
      return;
    }
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Rate limiting - Global
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
  limit: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100),
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // 10 attempts per window
  message: { error: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Body parsing with raw body capture for webhook signature verification
app.use(express.json({
  verify: (req: express.Request, _res: express.Response, buf: Buffer) => {
    (req as express.Request & { rawBody: string }).rawBody = buf.toString('utf8');
  }
}));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes - Auth routes with stricter rate limiting
app.use('/api/auth', authLimiter, authRoutes);

// Protected routes (require authentication)
app.use('/api/services', asyncHandler(authenticate), serviceRoutes);
app.use('/api/professionals', asyncHandler(authenticate), professionalRoutes);
app.use('/api/appointments', asyncHandler(authenticate), appointmentRoutes);
app.use('/api/payments', asyncHandler(authenticate), paymentRoutes);

// Public webhook endpoint (no auth - called by payment providers)
app.use('/api/payments/webhook', paymentRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 Noir Barber Shop Backend
📍 Server running on http://localhost:${PORT_STRING}
📚 Environment: ${process.env.NODE_ENV ?? 'development'}
🔗 Health check: http://localhost:${PORT_STRING}/health
  `);
});

export default app;