import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';
import { container } from '@infrastructure/di/container';
import { APPOINTMENT_REPOSITORY } from '@domain/repositories';
import { PROFESSIONAL_REPOSITORY } from '@domain/repositories';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { AppointmentUseCases } from '@application/use-cases/appointment.use-cases';
import type { AppointmentRepository } from '@domain/repositories/appointment.repository';
import type { ProfessionalRepository } from '@domain/repositories/professional.repository';
import type { ServiceRepository } from '@domain/repositories/service.repository';
import { asyncHandler } from '../middleware/async.handler';
import { authorize } from '../middleware/auth.middleware';

const router = Router();

// Dependency injection
const appointmentRepository = container.get<AppointmentRepository>(APPOINTMENT_REPOSITORY);
const professionalRepository = container.get<ProfessionalRepository>(PROFESSIONAL_REPOSITORY);
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const appointmentUseCases = new AppointmentUseCases(appointmentRepository, professionalRepository, serviceRepository);
const appointmentController = new AppointmentController(appointmentUseCases);

// Routes - All authenticated users can create appointments for themselves
router.post('/', asyncHandler(appointmentController.create.bind(appointmentController)));

// Read access - users can see their own, professionals can see theirs, admins see all
router.get('/', asyncHandler(appointmentController.findAll.bind(appointmentController)));
router.get('/:id', asyncHandler(appointmentController.findById.bind(appointmentController)));
router.get('/client/:clientId', asyncHandler(appointmentController.findByClient.bind(appointmentController)));
router.get('/professional/:professionalId', asyncHandler(appointmentController.findByProfessional.bind(appointmentController)));
router.get('/professional/:professionalId/slots', asyncHandler(appointmentController.getAvailableSlots.bind(appointmentController)));

// Update - users can update their own (with ownership check in controller), admins can update any
router.put('/:id', asyncHandler(appointmentController.update.bind(appointmentController)));

// Delete - Admin only (or ownership check in controller)
router.delete('/:id', authorize('ADMIN'), asyncHandler(appointmentController.delete.bind(appointmentController)));

export default router;