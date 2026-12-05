import { Request, Response, NextFunction } from 'express';
import { container } from '@infrastructure/di/container';
import { USER_REPOSITORY } from '@domain/repositories';
import { UserRepository } from '@domain/repositories/user.repository';
import { AuthUseCases } from '@application/use-cases/auth.use-cases';
import { TokenPayload } from '@application/use-cases/auth.use-cases';

const userRepository = container.get<UserRepository>(USER_REPOSITORY);
const authUseCases = new AuthUseCases(userRepository);

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload & { id: string };
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authorization header missing or invalid' });
      return;
    }

    const token = authHeader.substring(7);
    const payload = await authUseCases.validateToken(token);

    req.user = { ...payload, id: payload.sub };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
};