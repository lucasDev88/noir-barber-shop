import type { Appointment, AppointmentStatus } from '../entities/appointment.entity';

export interface AppointmentFilters {
  clientId?: string;
  professionalId?: string;
  serviceId?: string;
  status?: AppointmentStatus;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface AppointmentRepository {
  findById(id: string): Promise<Appointment | null>;
  findAll(filters?: AppointmentFilters): Promise<Appointment[]>;
  findByClientId(clientId: string): Promise<Appointment[]>;
  findByProfessionalId(professionalId: string): Promise<Appointment[]>;
  findByDateRange(dateFrom: Date, dateTo: Date): Promise<Appointment[]>;
  findByProfessionalAndDate(professionalId: string, date: Date): Promise<Appointment[]>;
  save(appointment: Appointment): Promise<Appointment>;
  delete(id: string): Promise<void>;
}

export const APPOINTMENT_REPOSITORY = Symbol('AppointmentRepository');