import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { container } from '@infrastructure/di/container';
import { USER_REPOSITORY } from '@domain/repositories';
import { AuthUseCases } from '@application/use-cases/auth.use-cases';
import type { UserRepository } from '@domain/repositories/user.repository';
import { asyncHandler } from '../middleware/async.handler';

const router = Router();

// Dependency injection
const userRepository = container.get<UserRepository>(USER_REPOSITORY);
const authUseCases = new AuthUseCases(userRepository);
const authController = new AuthController(authUseCases);

// Public routes
router.post('/register', asyncHandler(authController.register.bind(authController)));
router.post('/login', asyncHandler(authController.login.bind(authController)));
router.post('/refresh', asyncHandler(authController.refresh.bind(authController)));

// Protected routes (require authentication middleware)
router.get('/me', asyncHandler(authController.me.bind(authController)));
router.put('/change-password', asyncHandler(authController.changePassword.bind(authController)));

export default router;