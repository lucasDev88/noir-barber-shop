import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';
import { container } from '@infrastructure/di/container';
import { APPOINTMENT_REPOSITORY } from '@domain/repositories';
import { PROFESSIONAL_REPOSITORY } from '@domain/repositories';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { AppointmentUseCases } from '@application/use-cases/appointment.use-cases';
import { AppointmentRepository } from '@domain/repositories/appointment.repository';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';
import { ServiceRepository } from '@domain/repositories/service.repository';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';

const router = Router();

// Dependency injection
const appointmentRepository = container.get<AppointmentRepository>(APPOINTMENT_REPOSITORY);
const professionalRepository = container.get<ProfessionalRepository>(PROFESSIONAL_REPOSITORY);
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const appointmentUseCases = new AppointmentUseCases(appointmentRepository, professionalRepository, serviceRepository);
const appointmentController = new AppointmentController(appointmentUseCases);

// Public routes
router.get('/professional/:professionalId/slots', appointmentController.getAvailableSlots.bind(appointmentController));

// Protected routes (authenticated users)
router.get('/', authenticate, appointmentController.findAll.bind(appointmentController));
router.get('/:id', authenticate, appointmentController.findById.bind(appointmentController));
router.get('/client/:clientId', authenticate, appointmentController.findByClient.bind(appointmentController));
router.get('/professional/:professionalId', authenticate, appointmentController.findByProfessional.bind(appointmentController));
router.post('/', authenticate, authorize(['CLIENT', 'ADMIN']), appointmentController.create.bind(appointmentController));
router.put('/:id', authenticate, authorize(['CLIENT', 'PROFESSIONAL', 'ADMIN']), appointmentController.update.bind(appointmentController));
router.delete('/:id', authenticate, authorize(['CLIENT', 'PROFESSIONAL', 'ADMIN']), appointmentController.delete.bind(appointmentController));

export default router;