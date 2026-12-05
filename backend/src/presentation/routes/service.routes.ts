import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller';
import { container } from '@infrastructure/di/container';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { ServiceUseCases } from '@application/use-cases/service.use-cases';
import { ServiceRepository } from '@domain/repositories/service.repository';

const router = Router();

// Dependency injection
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const serviceUseCases = new ServiceUseCases(serviceRepository);
const serviceController = new ServiceController(serviceUseCases);

// Routes
router.get('/', serviceController.findAll.bind(serviceController));
router.get('/popular', serviceController.findPopular.bind(serviceController));
router.get('/:id', serviceController.findById.bind(serviceController));
router.post('/', serviceController.create.bind(serviceController));
router.put('/:id', serviceController.update.bind(serviceController));
router.delete('/:id', serviceController.delete.bind(serviceController));

export default router;