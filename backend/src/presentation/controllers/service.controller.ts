import type { Request, Response, NextFunction } from 'express';
import type { ServiceUseCases } from '@application/use-cases/service.use-cases';
import { z } from 'zod';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const createServiceSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  price: z.number().int().positive(),
  durationMinutes: z.number().int().positive(),
  icon: z.string().min(1),
  imageUrl: z.string().url().optional(),
  popular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const updateServiceSchema = createServiceSchema.partial();

export class ServiceController {
  constructor(private readonly serviceUseCases: ServiceUseCases) {}

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createServiceSchema.parse(req.body);
      const service = await this.serviceUseCases.create(data);
      res.status(201).json(service.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const services = await this.serviceUseCases.findAll(includeInactive);
      res.json(services.map(s => s.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findPopular(req: Request, res: Response, next: NextFunction) {
    try {
      const services = await this.serviceUseCases.findPopular();
      res.json(services.map(s => s.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const service = await this.serviceUseCases.findById(id);
      if (!service) {
        return res.status(404).json({ error: 'Service not found' });
      }
      res.json(service.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateServiceSchema.parse(req.body);
      const service = await this.serviceUseCases.update(id, data);
      res.json(service.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      // Services are admin-only resources - authorization already enforced at route level
      // This is defense in depth
      if (user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      const { id } = req.params as { id: string };
      await this.serviceUseCases.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}