import type { Request, Response, NextFunction } from 'express';
import type { AuthUseCases } from '@application/use-cases/auth.use-cases';
import type { UserProps } from '@domain/entities/user.entity';
import { UserRole } from '@domain/entities/user.entity';
import { z } from 'zod';

// Password complexity: min 12 chars, uppercase, lowercase, number, special char
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^])[A-Za-z\d@$!%*?&#^]{12,}$/;

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12).max(100).regex(passwordRegex, 'Password must be at least 12 characters with uppercase, lowercase, number, and special character'),
  name: z.string().min(1).max(100),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(12).max(100).regex(passwordRegex, 'Password must be at least 12 characters with uppercase, lowercase, number, and special character'),
});

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    toPublic(): Omit<UserProps, 'passwordHash'>;
  };
}

export class AuthController {
  constructor(private readonly authUseCases: AuthUseCases) {}

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const result = await this.authUseCases.register(data);
      res.status(201).json({
        user: result.user.toPublic(),
        tokens: result.tokens,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await this.authUseCases.login(data);
      res.json({
        user: result.user.toPublic(),
        tokens: result.tokens,
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);
      const tokens = await this.authUseCases.refreshToken(refreshToken);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  }

  me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      res.json(user.toPublic());
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      const data = changePasswordSchema.parse(req.body);
      await this.authUseCases.changePassword(user.id, data.currentPassword, data.newPassword);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}