import { injectable } from 'inversify';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';
import { AppointmentRepository, AppointmentFilters, APPOINTMENT_REPOSITORY } from '@domain/repositories/appointment.repository';
import { prisma } from '@infrastructure/database/prisma.client';

@injectable()
export class PrismaAppointmentRepository implements AppointmentRepository {
  async findById(id: string): Promise<Appointment | null> {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { client: true, professional: { include: { user: true } }, service: true },
    });
    return appointment ? this.toDomain(appointment) : null;
  }

  async findAll(filters?: AppointmentFilters): Promise<Appointment[]> {
    const where = this.buildWhere(filters);
    const appointments = await prisma.appointment.findMany({
      where,
      include: { client: true, professional: { include: { user: true } }, service: true },
      orderBy: { date: 'desc' },
    });
    return appointments.map(this.toDomain);
  }

  async findByClientId(clientId: string): Promise<Appointment[]> {
    const appointments = await prisma.appointment.findMany({
      where: { clientId },
      include: { client: true, professional: { include: { user: true } }, service: true },
      orderBy: { date: 'desc' },
    });
    return appointments.map(this.toDomain);
  }

  async findByProfessionalId(professionalId: string): Promise<Appointment[]> {
    const appointments = await prisma.appointment.findMany({
      where: { professionalId },
      include: { client: true, professional: { include: { user: true } }, service: true },
      orderBy: { date: 'asc' },
    });
    return appointments.map(this.toDomain);
  }

  async findByDateRange(dateFrom: Date, dateTo: Date): Promise<Appointment[]> {
    const appointments = await prisma.appointment.findMany({
      where: {
        date: { gte: dateFrom, lte: dateTo },
      },
      include: { client: true, professional: { include: { user: true } }, service: true },
      orderBy: { date: 'asc' },
    });
    return appointments.map(this.toDomain);
  }

  async findByProfessionalAndDate(professionalId: string, date: Date): Promise<Appointment[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await prisma.appointment.findMany({
      where: {
        professionalId,
        date: { gte: startOfDay, lte: endOfDay },
        status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
      },
      include: { service: true },
      orderBy: { time: 'asc' },
    });
    return appointments.map(this.toDomain);
  }

  async save(appointment: Appointment): Promise<Appointment> {
    const data = appointment.toPersistence();
    const saved = await prisma.appointment.upsert({
      where: { id: data.id },
      create: data,
      update: data,
    });
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await prisma.appointment.delete({ where: { id } });
  }

  private buildWhere(filters?: AppointmentFilters): any {
    if (!filters) return {};

    const where: any = {};

    if (filters.clientId) where.clientId = filters.clientId;
    if (filters.professionalId) where.professionalId = filters.professionalId;
    if (filters.serviceId) where.serviceId = filters.serviceId;
    if (filters.status) where.status = filters.status;

    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) where.date.gte = filters.dateFrom;
      if (filters.dateTo) where.date.lte = filters.dateTo;
    }

    return where;
  }

  private toDomain(data: any): Appointment {
    return Appointment.fromPersistence({
      id: data.id,
      clientId: data.clientId,
      professionalId: data.professionalId,
      serviceId: data.serviceId,
      date: data.date,
      time: data.time,
      status: data.status as AppointmentStatus,
      notes: data.notes,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}