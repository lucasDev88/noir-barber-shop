import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller';
import { container } from '@infrastructure/di/container';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { ServiceUseCases } from '@application/use-cases/service.use-cases';
import type { ServiceRepository } from '@domain/repositories/service.repository';
import { asyncHandler } from '../middleware/async.handler';
import { authorize } from '../middleware/auth.middleware';

const router = Router();

// Dependency injection
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const serviceUseCases = new ServiceUseCases(serviceRepository);
const serviceController = new ServiceController(serviceUseCases);

// Routes - Read access for all authenticated users
router.get('/', asyncHandler(serviceController.findAll.bind(serviceController)));
router.get('/popular', asyncHandler(serviceController.findPopular.bind(serviceController)));
router.get('/:id', asyncHandler(serviceController.findById.bind(serviceController)));

// Write access - Admin only
router.post('/', authorize('ADMIN'), asyncHandler(serviceController.create.bind(serviceController)));
router.put('/:id', authorize('ADMIN'), asyncHandler(serviceController.update.bind(serviceController)));
router.delete('/:id', authorize('ADMIN'), asyncHandler(serviceController.delete.bind(serviceController)));

export default router;