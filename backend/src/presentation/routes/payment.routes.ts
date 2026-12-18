import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { container } from '@infrastructure/di/container';
import { PAYMENT_REPOSITORY } from '@domain/repositories';
import { APPOINTMENT_REPOSITORY } from '@domain/repositories';
import { PaymentUseCases } from '@application/use-cases/payment.use-cases';
import type { PaymentRepository } from '@domain/repositories/payment.repository';
import type { AppointmentRepository } from '@domain/repositories/appointment.repository';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/async.handler';

const router = Router();

// Dependency injection
const paymentRepository = container.get<PaymentRepository>(PAYMENT_REPOSITORY);
const appointmentRepository = container.get<AppointmentRepository>(APPOINTMENT_REPOSITORY);
const paymentUseCases = new PaymentUseCases(paymentRepository, appointmentRepository);
const paymentController = new PaymentController(paymentUseCases);

// Protected routes (require authentication)
router.get('/', authenticate, asyncHandler(paymentController.findAll.bind(paymentController)));
router.get('/by-status', authenticate, authorize('ADMIN'), asyncHandler(paymentController.findByStatus.bind(paymentController)));
router.get('/:id', authenticate, asyncHandler(paymentController.findById.bind(paymentController)));
router.get('/appointment/:appointmentId', authenticate, asyncHandler(paymentController.findByAppointmentId.bind(paymentController)));
router.post('/', authenticate, asyncHandler(paymentController.create.bind(paymentController)));

// Admin only for payment processing mutations
router.post('/:id/process', authenticate, authorize('ADMIN'), asyncHandler(paymentController.processPayment.bind(paymentController)));
router.post('/:id/refund', authenticate, authorize('ADMIN'), asyncHandler(paymentController.refundPayment.bind(paymentController)));
router.delete('/:id', authenticate, authorize('ADMIN'), asyncHandler(paymentController.delete.bind(paymentController)));

// Webhook endpoint (no authentication - called by payment provider)
router.post('/webhook', asyncHandler(paymentController.webhook.bind(paymentController)));

export default router;