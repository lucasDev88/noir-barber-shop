import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { errorHandler, notFoundHandler } from './presentation/middleware/error.middleware';
import { authenticate } from './presentation/middleware/auth.middleware';
import { asyncHandler } from './presentation/middleware/async.handler';

import serviceRoutes from './presentation/routes/service.routes';
import professionalRoutes from './presentation/routes/professional.routes';
import appointmentRoutes from './presentation/routes/appointment.routes';
import authRoutes from './presentation/routes/auth.routes';
import paymentRoutes from './presentation/routes/payment.routes';

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const PORT_STRING = String(PORT);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
  limit: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100),
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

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

// API Routes
app.use('/api/auth', authRoutes);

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