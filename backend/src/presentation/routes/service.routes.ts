import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller';
import { container } from '@infrastructure/di/container';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { ServiceUseCases } from '@application/use-cases/service.use-cases';
import type { ServiceRepository } from '@domain/repositories/service.repository';
import { asyncHandler } from '../middleware/async.handler';

const router = Router();

// Dependency injection
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const serviceUseCases = new ServiceUseCases(serviceRepository);
const serviceController = new ServiceController(serviceUseCases);

// Routes
router.get('/', asyncHandler(serviceController.findAll.bind(serviceController)));
router.get('/popular', asyncHandler(serviceController.findPopular.bind(serviceController)));
router.get('/:id', asyncHandler(serviceController.findById.bind(serviceController)));
router.post('/', asyncHandler(serviceController.create.bind(serviceController)));
router.put('/:id', asyncHandler(serviceController.update.bind(serviceController)));
router.delete('/:id', asyncHandler(serviceController.delete.bind(serviceController)));

export default router;