import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { container } from '@infrastructure/di/container';
import { USER_REPOSITORY } from '@domain/repositories';
import { UserRepository } from '@domain/repositories/user.repository';
import { AuthUseCases } from '@application/use-cases/auth.use-cases';
import { AuthController } from '@presentation/controllers/auth.controller';
import { ServiceUseCases } from '@application/use-cases/service.use-cases';
import { ServiceController } from '@presentation/controllers/service.controller';
import { ProfessionalUseCases } from '@application/use-cases/professional.use-cases';
import { ProfessionalController } from '@presentation/controllers/professional.controller';
import { AppointmentUseCases } from '@application/use-cases/appointment.use-cases';
import { AppointmentController } from '@presentation/controllers/appointment.controller';
import { PaymentUseCases } from '@application/use-cases/payment.use-cases';
import { PaymentController } from '@presentation/controllers/payment.controller';
import { errorHandler, notFoundHandler } from '@presentation/middleware/error.middleware';
import { authenticate } from '@presentation/middleware/auth.middleware';
import { PrismaClient } from '@prisma/client';
import { PAYMENT_REPOSITORY } from '@domain/repositories';
import { APPOINTMENT_REPOSITORY } from '@domain/repositories';
import { PaymentRepository } from '@domain/repositories/payment.repository';
import { AppointmentRepository } from '@domain/repositories/appointment.repository';

export interface TestAppDependencies {
  prisma: PrismaClient;
  userRepository: UserRepository;
}

export function createTestApp(deps: TestAppDependencies): Express {
  const app = express();

  // Security middleware
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // CORS
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // Rate limiting (disabled for tests)
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: { error: 'Too many requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  // Body parsing with raw body capture for webhook signature verification
  app.use(express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  }));
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Setup dependencies with test repositories
  const userRepository = deps.userRepository;
  const authUseCases = new AuthUseCases(userRepository);
  const authController = new AuthController(authUseCases);

  const serviceUseCases = container.get<ServiceUseCases>('ServiceUseCases');
  const serviceController = new ServiceController(serviceUseCases);

  const professionalUseCases = container.get<ProfessionalUseCases>('ProfessionalUseCases');
  const professionalController = new ProfessionalController(professionalUseCases);

  const appointmentUseCases = container.get<AppointmentUseCases>('AppointmentUseCases');
  const appointmentController = new AppointmentController(appointmentUseCases);

  const paymentUseCases = container.get<PaymentUseCases>('PaymentUseCases');
  const paymentController = new PaymentController(paymentUseCases);

  // Rebind routes with test dependencies
  const testAuthRoutes = createAuthRoutes(authController);
  const testServiceRoutes = createServiceRoutes(serviceController, authenticate);
  const testProfessionalRoutes = createProfessionalRoutes(professionalController, authenticate);
  const testAppointmentRoutes = createAppointmentRoutes(appointmentController, authenticate);
  const testPaymentRoutes = createPaymentRoutes(paymentController, authenticate);

  // API Routes
  app.use('/api/auth', testAuthRoutes);
  app.use('/api/services', testServiceRoutes);
  app.use('/api/professionals', testProfessionalRoutes);
  app.use('/api/appointments', testAppointmentRoutes);
  app.use('/api/payments', testPaymentRoutes);

  // Public webhook endpoint (no auth - called by payment providers)
  app.use('/api/payments/webhook', createPaymentRoutes(paymentController, (req: any, res: any, next: any) => next()));

  // 404 handler
  app.use(notFoundHandler);

  // Error handler
  app.use(errorHandler);

  return app;
}

function createAuthRoutes(authController: AuthController) {
  const { Router } = require('express');
  const router = Router();

  router.post('/register', authController.register.bind(authController));
  router.post('/login', authController.login.bind(authController));
  router.post('/refresh', authController.refresh.bind(authController));
  router.get('/me', authController.me.bind(authController));
  router.put('/change-password', authController.changePassword.bind(authController));

  return router;
}

function createServiceRoutes(serviceController: ServiceController, authenticate: any) {
  const { Router } = require('express');
  const router = Router();

  router.get('/', serviceController.list.bind(serviceController));
  router.get('/:id', serviceController.getById.bind(serviceController));
  router.post('/', authenticate, serviceController.create.bind(serviceController));
  router.put('/:id', authenticate, serviceController.update.bind(serviceController));
  router.delete('/:id', authenticate, serviceController.delete.bind(serviceController));

  return router;
}

function createProfessionalRoutes(professionalController: ProfessionalController, authenticate: any) {
  const { Router } = require('express');
  const router = Router();

  router.get('/', professionalController.list.bind(professionalController));
  router.get('/:id', professionalController.getById.bind(professionalController));
  router.get('/:id/schedule', professionalController.getSchedule.bind(professionalController));
  router.post('/', authenticate, professionalController.create.bind(professionalController));
  router.put('/:id', authenticate, professionalController.update.bind(professionalController));

  return router;
}

function createAppointmentRoutes(appointmentController: AppointmentController, authenticate: any) {
  const { Router } = require('express');
  const router = Router();

  router.get('/', authenticate, appointmentController.list.bind(appointmentController));
  router.get('/:id', authenticate, appointmentController.getById.bind(appointmentController));
  router.post('/', authenticate, appointmentController.create.bind(appointmentController));
  router.put('/:id', authenticate, appointmentController.update.bind(appointmentController));
  router.delete('/:id', authenticate, appointmentController.delete.bind(appointmentController));
  router.patch('/:id/status', authenticate, appointmentController.updateStatus.bind(appointmentController));

  return router;
}

function createPaymentRoutes(paymentController: PaymentController, authenticate: any) {
  const { Router } = require('express');
  const router = Router();

  router.get('/', authenticate, paymentController.findAll.bind(paymentController));
  router.get('/by-status', authenticate, paymentController.findByStatus.bind(paymentController));
  router.get('/:id', authenticate, paymentController.findById.bind(paymentController));
  router.get('/appointment/:appointmentId', authenticate, paymentController.findByAppointmentId.bind(paymentController));
  router.post('/', authenticate, paymentController.create.bind(paymentController));
  router.post('/:id/process', authenticate, paymentController.processPayment.bind(paymentController));
  router.post('/:id/refund', authenticate, paymentController.refundPayment.bind(paymentController));
  router.delete('/:id', authenticate, paymentController.delete.bind(paymentController));
  router.post('/webhook', paymentController.webhook.bind(paymentController));

  return router;
}

// Alternative: Create app with custom container for full DI control
export async function createTestAppWithContainer(prisma: PrismaClient): Promise<Express> {
  const { UserRepositoryPrisma } = await import('@infrastructure/repositories/user.repository.prisma');
  const userRepository = new UserRepositoryPrisma(prisma);

  return createTestApp({ prisma, userRepository });
}