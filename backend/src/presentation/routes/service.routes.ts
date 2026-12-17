import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller';
import { container } from '@infrastructure/di/container';
import { SERVICE_REPOSITORY } from '@domain/repositories';
import { ServiceUseCases } from '@application/use-cases/service.use-cases';
import { ServiceRepository } from '@domain/repositories/service.repository';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';

const router = Router();

// Dependency injection
const serviceRepository = container.get<ServiceRepository>(SERVICE_REPOSITORY);
const serviceUseCases = new ServiceUseCases(serviceRepository);
const serviceController = new ServiceController(serviceUseCases);

// Public routes
router.get('/', serviceController.findAll.bind(serviceController));
router.get('/popular', serviceController.findPopular.bind(serviceController));
router.get('/:id', serviceController.findById.bind(serviceController));

// Protected routes (admin only)
router.post('/', authenticate, authorize(['ADMIN']), serviceController.create.bind(serviceController));
router.put('/:id', authenticate, authorize(['ADMIN']), serviceController.update.bind(serviceController));
router.delete('/:id', authenticate, authorize(['ADMIN']), serviceController.delete.bind(serviceController));

export default router;