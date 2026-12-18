import type { Request, Response, NextFunction } from 'express';
import type { ProfessionalUseCases } from '@application/use-cases/professional.use-cases';
import { z } from 'zod';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const createProfessionalSchema = z.object({
  bio: z.string().min(1).max(1000),
  role: z.string().min(1).max(100),
  specialties: z.array(z.string()).optional(),
  serviceIds: z.array(z.string().uuid()).optional(),
  availabilities: z.array(z.object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    isActive: z.boolean().optional(),
  })).optional(),
});

const updateProfessionalSchema = z.object({
  bio: z.string().min(1).max(1000).optional(),
  role: z.string().min(1).max(100).optional(),
});

const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  isActive: z.boolean().optional(),
});

export class ProfessionalController {
  constructor(private readonly professionalUseCases: ProfessionalUseCases) {}

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data = createProfessionalSchema.parse(req.body);
      const professional = await this.professionalUseCases.create({
        ...data,
        userId: user.id, // Force ownership - authenticated user can only create professional for themselves
      });
      res.status(201).json(professional.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const professionals = await this.professionalUseCases.findAll();
      res.json(professionals.map(p => p.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findWithServices(req: Request, res: Response, next: NextFunction) {
    try {
      const professionals = await this.professionalUseCases.findWithServices();
      res.json(professionals.map(p => p.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const professional = await this.professionalUseCases.findById(id);
      if (!professional) {
        return res.status(404).json({ error: 'Professional not found' });
      }
      res.json(professional.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findByUserId(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const professional = await this.professionalUseCases.findByUserId(userId);
      if (!professional) {
        return res.status(404).json({ error: 'Professional not found' });
      }
      res.json(professional.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateProfessionalSchema.parse(req.body);
      const professional = await this.professionalUseCases.update(id, data);
      res.json(professional.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async addAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { professionalId } = req.params;
      const data = availabilitySchema.parse(req.body);
      const availability = await this.professionalUseCases.addAvailability(professionalId, data);
      res.status(201).json(availability.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async removeAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { availabilityId } = req.params;
      await this.professionalUseCases.removeAvailability(availabilityId);
      res.status(204).send();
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

      const { id } = req.params;
      const professional = await this.professionalUseCases.findById(id);
      if (!professional) {
        return res.status(404).json({ error: 'Professional not found' });
      }

      // Ownership check: professionals can only delete their own profile, admins can delete any
      const isAdmin = user.role === 'ADMIN';
      if (!isAdmin && professional.userId !== user.id) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      await this.professionalUseCases.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}