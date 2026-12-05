import { Router } from 'express';
import { ProfessionalController } from '../controllers/professional.controller';
import { container } from '@infrastructure/di/container';
import { PROFESSIONAL_REPOSITORY } from '@domain/repositories';
import { ProfessionalUseCases } from '@application/use-cases/professional.use-cases';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';

const router = Router();

// Dependency injection
const professionalRepository = container.get<ProfessionalRepository>(PROFESSIONAL_REPOSITORY);
const professionalUseCases = new ProfessionalUseCases(professionalRepository);
const professionalController = new ProfessionalController(professionalUseCases);

// Routes
router.get('/', professionalController.findAll.bind(professionalController));
router.get('/with-services', professionalController.findWithServices.bind(professionalController));
router.get('/:id', professionalController.findById.bind(professionalController));
router.get('/user/:userId', professionalController.findByUserId.bind(professionalController));
router.post('/', professionalController.create.bind(professionalController));
router.put('/:id', professionalController.update.bind(professionalController));
router.post('/:professionalId/availabilities', professionalController.addAvailability.bind(professionalController));
router.delete('/availabilities/:availabilityId', professionalController.removeAvailability.bind(professionalController));
router.delete('/:id', professionalController.delete.bind(professionalController));

export default router;