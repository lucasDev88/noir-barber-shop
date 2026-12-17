import { Router } from 'express';
import { ProfessionalController } from '../controllers/professional.controller';
import { container } from '@infrastructure/di/container';
import { PROFESSIONAL_REPOSITORY } from '@domain/repositories';
import { ProfessionalUseCases } from '@application/use-cases/professional.use-cases';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';

const router = Router();

// Dependency injection
const professionalRepository = container.get<ProfessionalRepository>(PROFESSIONAL_REPOSITORY);
const professionalUseCases = new ProfessionalUseCases(professionalRepository);
const professionalController = new ProfessionalController(professionalUseCases);

// Public routes
router.get('/', professionalController.findAll.bind(professionalController));
router.get('/with-services', professionalController.findWithServices.bind(professionalController));
router.get('/:id', professionalController.findById.bind(professionalController));
router.get('/user/:userId', professionalController.findByUserId.bind(professionalController));
router.get('/:professionalId/slots', professionalController.getAvailableSlots.bind(professionalController));

// Protected routes
router.post('/', authenticate, authorize(['ADMIN']), professionalController.create.bind(professionalController));
router.put('/:id', authenticate, authorize(['ADMIN', 'PROFESSIONAL']), professionalController.update.bind(professionalController));
router.post('/:professionalId/availabilities', authenticate, authorize(['ADMIN', 'PROFESSIONAL']), professionalController.addAvailability.bind(professionalController));
router.delete('/availabilities/:availabilityId', authenticate, authorize(['ADMIN', 'PROFESSIONAL']), professionalController.removeAvailability.bind(professionalController));
router.delete('/:id', authenticate, authorize(['ADMIN']), professionalController.delete.bind(professionalController));

export default router;