import { Request, Response, NextFunction } from 'express';
import { AuthUseCases, RegisterDTO, LoginDTO, UserRole } from '@application/use-cases/auth.use-cases';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(1).max(100),
  phone: z.string().optional(),
  role: z.enum(['CLIENT', 'PROFESSIONAL', 'ADMIN']).optional().transform((v) => v as UserRole | undefined),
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
  newPassword: z.string().min(8).max(100),
});

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;
type RefreshInput = z.infer<typeof refreshSchema>;
type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export class AuthController {
  constructor(private readonly authUseCases: AuthUseCases) {}

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body) as RegisterInput;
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
      const data = loginSchema.parse(req.body) as LoginInput;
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
      const { refreshToken } = refreshSchema.parse(req.body) as RefreshInput;
      const tokens = await this.authUseCases.refreshToken(refreshToken);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as any).user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      res.json(user.toPublic());
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as any).user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      const data = changePasswordSchema.parse(req.body) as ChangePasswordInput;
      await this.authUseCases.changePassword(user.id, data.currentPassword, data.newPassword);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}