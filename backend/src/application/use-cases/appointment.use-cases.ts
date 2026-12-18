import { inject, injectable } from 'inversify';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';
import { APPOINTMENT_REPOSITORY, AppointmentRepository, AppointmentFilters } from '@domain/repositories/appointment.repository';
import { PROFESSIONAL_REPOSITORY, ProfessionalRepository } from '@domain/repositories/professional.repository';
import { SERVICE_REPOSITORY, ServiceRepository } from '@domain/repositories/service.repository';

export type { AppointmentFilters };

export interface CreateAppointmentDTO {
  clientId: string;
  professionalId: string;
  serviceId: string;
  date: Date;
  time: string;
  notes?: string;
}

export interface UpdateAppointmentDTO {
  date?: Date;
  time?: string;
  status?: AppointmentStatus;
  notes?: string;
}

export interface AvailableSlot {
  time: string;
  available: boolean;
}

@injectable()
export class AppointmentUseCases {
  constructor(
    @inject(APPOINTMENT_REPOSITORY) private readonly appointmentRepository: AppointmentRepository,
    @inject(PROFESSIONAL_REPOSITORY) private readonly professionalRepository: ProfessionalRepository,
    @inject(SERVICE_REPOSITORY) private readonly serviceRepository: ServiceRepository
  ) {}

  async create(dto: CreateAppointmentDTO): Promise<Appointment> {
    // Validate professional exists
    const professional = await this.professionalRepository.findById(dto.professionalId);
    if (!professional) {
      throw new Error('Professional not found');
    }

    // Validate service exists
    const service = await this.serviceRepository.findById(dto.serviceId);
    if (!service) {
      throw new Error('Service not found');
    }

    // Check for conflicts
    const conflicts = await this.appointmentRepository.findByProfessionalAndDate(dto.professionalId, dto.date);
    const hasConflict = conflicts.some(a => a.time === dto.time && ![AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW].includes(a.status));
    if (hasConflict) {
      throw new Error('Time slot already booked');
    }

    // Check if professional is available at that time
    const availabilities = await this.professionalRepository.findAvailabilitiesByProfessional(dto.professionalId);
    const dayOfWeek = dto.date.getDay();
    const dayAvailability = availabilities.find(a => a.dayOfWeek === dayOfWeek && a.isActive);
    if (!dayAvailability?.isTimeInRange(dto.time)) {
      throw new Error('Professional not available at this time');
    }

    const appointment = Appointment.create({
      ...dto,
      status: AppointmentStatus.SCHEDULED,
    });
    return this.appointmentRepository.save(appointment);
  }

  async findById(id: string): Promise<Appointment | null> {
    return this.appointmentRepository.findById(id);
  }

  async findAll(filters?: AppointmentFilters): Promise<Appointment[]> {
    return this.appointmentRepository.findAll(filters);
  }

  async findByClientId(clientId: string): Promise<Appointment[]> {
    return this.appointmentRepository.findByClientId(clientId);
  }

  async findByProfessionalId(professionalId: string): Promise<Appointment[]> {
    return this.appointmentRepository.findByProfessionalId(professionalId);
  }

  async update(id: string, dto: UpdateAppointmentDTO): Promise<Appointment> {
    const existing = await this.appointmentRepository.findById(id);
    if (!existing) {
      throw new Error('Appointment not found');
    }

    let updated = existing;

    if (dto.date && dto.time) {
      updated = existing.reschedule(dto.date, dto.time);
    } else if (dto.date) {
      updated = existing.reschedule(dto.date, existing.time);
    } else if (dto.time) {
      updated = existing.reschedule(existing.date, dto.time);
    }

    if (dto.status) {
      switch (dto.status) {
        case AppointmentStatus.CONFIRMED:
          updated = updated.confirm();
          break;
        case AppointmentStatus.COMPLETED:
          updated = updated.complete();
          break;
        case AppointmentStatus.CANCELLED:
          updated = updated.cancel();
          break;
        case AppointmentStatus.NO_SHOW:
          updated = updated.markNoShow();
          break;
      }
    }

    if (dto.notes !== undefined) {
      updated = updated.addNotes(dto.notes);
    }

    return this.appointmentRepository.save(updated);
  }

  async getAvailableSlots(professionalId: string, date: Date): Promise<AvailableSlot[]> {
    const professional = await this.professionalRepository.findWithAvailabilities();
    const prof = professional.find(p => p.id === professionalId);
    if (!prof) {
      throw new Error('Professional not found');
    }

    const dayOfWeek = date.getDay();
    const dayAvailability = prof.availabilities?.find(a => a.dayOfWeek === dayOfWeek && a.isActive);
    if (!dayAvailability) {
      return [];
    }

    const allSlots = dayAvailability.generateSlots();
    const existingAppointments = await this.appointmentRepository.findByProfessionalAndDate(professionalId, date);
    // Filter out cancelled and no-show appointments - they don't block slots
    const bookedTimes = new Set(
      existingAppointments
        .filter(a => ![AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW].includes(a.status))
        .map(a => a.time)
    );

    return allSlots.map(time => ({
      time,
      available: !bookedTimes.has(time),
    }));
  }

  async delete(id: string): Promise<void> {
    await this.appointmentRepository.delete(id);
  }
}