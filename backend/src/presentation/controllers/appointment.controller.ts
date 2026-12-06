import { Request, Response, NextFunction } from 'express';
import { AppointmentUseCases } from '@application/use-cases/appointment.use-cases';
import { AppointmentStatus } from '@domain/entities/appointment.entity';
import { z } from 'zod';

const createAppointmentSchema = z.object({
  clientId: z.string().min(1),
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
  clientId: z.string().min(1).optional(),
  professionalId: z.string().min(1).optional(),
  serviceId: z.string().min(1).optional(),
});

type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;

export class AppointmentController {
  constructor(private readonly appointmentUseCases: AppointmentUseCases) {}

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createAppointmentSchema.parse(req.body) as CreateAppointmentInput;
      const appointment = await this.appointmentUseCases.create({
        ...data,
        date: new Date(data.date),
      });
      res.status(201).json(appointment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters: any = {};
      if (req.query.clientId) filters.clientId = req.query.clientId as string;
      if (req.query.professionalId) filters.professionalId = req.query.professionalId as string;
      if (req.query.serviceId) filters.serviceId = req.query.serviceId as string;
      if (req.query.status) filters.status = req.query.status as any;
      if (req.query.dateFrom) filters.dateFrom = new Date(req.query.dateFrom as string);
      if (req.query.dateTo) filters.dateTo = new Date(req.query.dateTo as string);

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
      const data = updateAppointmentSchema.parse(req.body) as UpdateAppointmentInput;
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

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.appointmentUseCases.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}