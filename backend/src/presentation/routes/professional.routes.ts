import { Router } from 'express';
import { ProfessionalController } from '../controllers/professional.controller';
import { container } from '@infrastructure/di/container';
import { PROFESSIONAL_REPOSITORY } from '@domain/repositories';
import { ProfessionalUseCases } from '@application/use-cases/professional.use-cases';
import type { ProfessionalRepository } from '@domain/repositories/professional.repository';
import { asyncHandler } from '../middleware/async.handler';
import { authorize } from '../middleware/auth.middleware';

const router = Router();

// Dependency injection
const professionalRepository = container.get<ProfessionalRepository>(PROFESSIONAL_REPOSITORY);
const professionalUseCases = new ProfessionalUseCases(professionalRepository);
const professionalController = new ProfessionalController(professionalUseCases);

// Routes - Read access for all authenticated users
router.get('/', asyncHandler(professionalController.findAll.bind(professionalController)));
router.get('/with-services', asyncHandler(professionalController.findWithServices.bind(professionalController)));
router.get('/:id', asyncHandler(professionalController.findById.bind(professionalController)));
router.get('/user/:userId', asyncHandler(professionalController.findByUserId.bind(professionalController)));

// Write access - Admin and Professional
router.post('/', authorize('ADMIN', 'PROFESSIONAL'), asyncHandler(professionalController.create.bind(professionalController)));
router.put('/:id', authorize('ADMIN', 'PROFESSIONAL'), asyncHandler(professionalController.update.bind(professionalController)));
router.post('/:professionalId/availabilities', authorize('ADMIN', 'PROFESSIONAL'), asyncHandler(professionalController.addAvailability.bind(professionalController)));
router.delete('/availabilities/:availabilityId', authorize('ADMIN', 'PROFESSIONAL'), asyncHandler(professionalController.removeAvailability.bind(professionalController)));
router.delete('/:id', authorize('ADMIN'), asyncHandler(professionalController.delete.bind(professionalController)));

export default router;