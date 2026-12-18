import type { Request, Response, NextFunction } from 'express';
import type { AppointmentUseCases, AppointmentFilters } from '@application/use-cases/appointment.use-cases';
import { AppointmentStatus } from '@domain/entities/appointment.entity';
import { z } from 'zod';

const createAppointmentSchema = z.object({
  professionalId: z.string().min(1),
  serviceId: z.string().min(1),
  date: z.string().datetime(),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  notes: z.string().optional(),
});

const updateAppointmentSchema = z.object({
  date: z.string().datetime().optional(),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
  status: z.nativeEnum(AppointmentStatus).optional(),
  notes: z.string().optional(),
});

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export class AppointmentController {
  constructor(private readonly appointmentUseCases: AppointmentUseCases) {}

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data = createAppointmentSchema.parse(req.body);
      const appointment = await this.appointmentUseCases.create({
        ...data,
        clientId: user.id, // Force ownership - authenticated user can only book for themselves
        date: new Date(data.date),
      });
      res.status(201).json(appointment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters: AppointmentFilters = {};
      const getQueryParam = (key: string): string | undefined => {
        const value = req.query[key];
        if (Array.isArray(value)) return value[0] as string;
        return value as string | undefined;
      };

      const clientId = getQueryParam('clientId');
      if (clientId) {
        filters.clientId = clientId;
      }

      const professionalId = getQueryParam('professionalId');
      if (professionalId) {
        filters.professionalId = professionalId;
      }

      const serviceId = getQueryParam('serviceId');
      if (serviceId) {
        filters.serviceId = serviceId;
      }

      const status = getQueryParam('status');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-assignment
      if (status && Object.values(AppointmentStatus).includes(status as AppointmentStatus)) {
        filters.status = status as AppointmentStatus; // eslint-disable-line @typescript-eslint/no-unsafe-enum-assignment
      }

      const dateFrom = getQueryParam('dateFrom');
      if (dateFrom) {
        filters.dateFrom = new Date(dateFrom);
      }

      const dateTo = getQueryParam('dateTo');
      if (dateTo) {
        filters.dateTo = new Date(dateTo);
      }

      const appointments = await this.appointmentUseCases.findAll(filters);
      res.json(appointments.map(a => a.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const appointment = await this.appointmentUseCases.findById(id);
      if (!appointment) {
        return res.status(404).json({ error: 'Appointment not found' });
      }
      res.json(appointment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findByClient(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId } = req.params;
      const appointments = await this.appointmentUseCases.findByClientId(clientId);
      res.json(appointments.map(a => a.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findByProfessional(req: Request, res: Response, next: NextFunction) {
    try {
      const { professionalId } = req.params;
      const appointments = await this.appointmentUseCases.findByProfessionalId(professionalId);
      res.json(appointments.map(a => a.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateAppointmentSchema.parse(req.body);
      const appointment = await this.appointmentUseCases.update(id, {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      });
      res.json(appointment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async getAvailableSlots(req: Request, res: Response, next: NextFunction) {
    try {
      const { professionalId } = req.params;
      const dateParam = req.query.date as string;
      if (!dateParam) {
        return res.status(400).json({ error: 'Date query parameter is required' });
      }
      const slots = await this.appointmentUseCases.getAvailableSlots(professionalId, new Date(dateParam));
      res.json(slots);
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
      const appointment = await this.appointmentUseCases.findById(id);
      if (!appointment) {
        return res.status(404).json({ error: 'Appointment not found' });
      }

      // Ownership check: users can only delete their own appointments, admins can delete any
      const isAdmin = user.role === 'ADMIN';
      if (!isAdmin && appointment.clientId !== user.id) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      await this.appointmentUseCases.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}