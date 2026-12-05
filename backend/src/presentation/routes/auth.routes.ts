import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { container } from '@infrastructure/di/container';
import { USER_REPOSITORY } from '@domain/repositories';
import { AuthUseCases } from '@application/use-cases/auth.use-cases';
import { UserRepository } from '@domain/repositories/user.repository';

const router = Router();

// Dependency injection
const userRepository = container.get<UserRepository>(USER_REPOSITORY);
const authUseCases = new AuthUseCases(userRepository);
const authController = new AuthController(authUseCases);

// Public routes
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/refresh', authController.refresh.bind(authController));

// Protected routes (require authentication middleware)
router.get('/me', authController.me.bind(authController));
router.put('/change-password', authController.changePassword.bind(authController));

export default router;