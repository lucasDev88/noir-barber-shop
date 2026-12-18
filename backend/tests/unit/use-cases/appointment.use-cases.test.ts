import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';
import { Availability } from '@domain/entities/availability.entity';
import { Professional } from '@domain/entities/professional.entity';
import { Service } from '@domain/entities/service.entity';
import { AppointmentUseCases, CreateAppointmentDTO, UpdateAppointmentDTO, AvailableSlot } from '@application/use-cases/appointment.use-cases';
import { AppointmentRepository, AppointmentFilters } from '@domain/repositories/appointment.repository';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';
import { ServiceRepository } from '@domain/repositories/service.repository';

// Mock Repositories
const createMockAppointmentRepository = () => ({
  findById: vi.fn(),
  findAll: vi.fn(),
  findByClientId: vi.fn(),
  findByProfessionalId: vi.fn(),
  findByDateRange: vi.fn(),
  findByProfessionalAndDate: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
});

const createMockProfessionalRepository = () => ({
  findById: vi.fn(),
  findByUserId: vi.fn(),
  findAll: vi.fn(),
  findWithServices: vi.fn(),
  findWithAvailabilities: vi.fn(),
  save: vi.fn(),
  saveAvailability: vi.fn(),
  findAvailabilitiesByProfessional: vi.fn(),
  delete: vi.fn(),
  deleteAvailability: vi.fn(),
});

const createMockServiceRepository = () => ({
  findById: vi.fn(),
  findAll: vi.fn(),
  findPopular: vi.fn(),
  findByIds: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
});

// Helper to create mock professional with availabilities using fromPersistence
const createMockProfessionalWithAvailabilities = (availabilities: Availability[] = []) => {
  return Professional.fromPersistence({
    id: 'prof-123',
    userId: 'user-123',
    bio: 'Experienced barber',
    role: 'Barber',
    availabilities,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
};

// Helper to create mock availability
const createMockAvailability = (dayOfWeek: number, startTime: string, endTime: string, isActive = true) => {
  return Availability.fromPersistence({
    id: `avail-${dayOfWeek}`,
    professionalId: 'prof-123',
    dayOfWeek,
    startTime,
    endTime,
    isActive,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
};

describe('AppointmentUseCases', () => {
  let appointmentUseCases: AppointmentUseCases;
  let mockAppointmentRepository: ReturnType<typeof createMockAppointmentRepository>;
  let mockProfessionalRepository: ReturnType<typeof createMockProfessionalRepository>;
  let mockServiceRepository: ReturnType<typeof createMockServiceRepository>;

  const professionalId = 'prof-123';
  const clientId = 'client-123';
  const serviceId = 'service-123';
  // Use local dates to avoid timezone issues
  const appointmentDate = new Date(2024, 11, 16, 10, 0, 0); // Dec 16, 2024 (Monday) 10:00 local
  const appointmentTime = '10:00';

  beforeEach(() => {
    mockAppointmentRepository = createMockAppointmentRepository();
    mockProfessionalRepository = createMockProfessionalRepository();
    mockServiceRepository = createMockServiceRepository();

    appointmentUseCases = new AppointmentUseCases(
      mockAppointmentRepository as unknown as AppointmentRepository,
      mockProfessionalRepository as unknown as ProfessionalRepository,
      mockServiceRepository as unknown as ServiceRepository
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    const validCreateDTO: CreateAppointmentDTO = {
      clientId,
      professionalId,
      serviceId,
      date: appointmentDate,
      time: appointmentTime,
      notes: 'Test appointment',
    };

    it('should create appointment successfully', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '18:00'); // Monday
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });
      const mockAppointment = Appointment.create({
        ...validCreateDTO,
        status: AppointmentStatus.SCHEDULED,
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);
      mockAppointmentRepository.save.mockResolvedValue(mockAppointment);

      const result = await appointmentUseCases.create(validCreateDTO);

      expect(result).toBeInstanceOf(Appointment);
      expect(result.clientId).toBe(clientId);
      expect(result.professionalId).toBe(professionalId);
      expect(result.serviceId).toBe(serviceId);
      expect(result.status).toBe(AppointmentStatus.SCHEDULED);
      expect(result.notes).toBe('Test appointment');
      expect(mockAppointmentRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should throw error when professional not found', async () => {
      mockProfessionalRepository.findById.mockResolvedValue(null);

      await expect(appointmentUseCases.create(validCreateDTO)).rejects.toThrow('Professional not found');
      expect(mockServiceRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw error when service not found', async () => {
      const mockProfessional = createMockProfessionalWithAvailabilities();
      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(null);

      await expect(appointmentUseCases.create(validCreateDTO)).rejects.toThrow('Service not found');
    });

    it('should throw error when time slot already booked', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '18:00');
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });
      const existingAppointment = Appointment.create({
        ...validCreateDTO,
        id: 'existing-123',
        status: AppointmentStatus.SCHEDULED,
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([existingAppointment]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);

      await expect(appointmentUseCases.create(validCreateDTO)).rejects.toThrow('Time slot already booked');
    });

    it('should allow booking cancelled time slots', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '18:00');
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });
      const cancelledAppointment = Appointment.create({
        ...validCreateDTO,
        id: 'cancelled-123',
        status: AppointmentStatus.CANCELLED,
      });
      const mockAppointment = Appointment.create({
        ...validCreateDTO,
        status: AppointmentStatus.SCHEDULED,
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([cancelledAppointment]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);
      mockAppointmentRepository.save.mockResolvedValue(mockAppointment);

      const result = await appointmentUseCases.create(validCreateDTO);

      expect(result.status).toBe(AppointmentStatus.SCHEDULED);
    });

    it('should throw error when professional not available at that time (wrong day)', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '18:00'); // Monday only
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);

      // Appointment on Sunday (day 0), but professional only available Monday (day 1)
      const sundayDTO = { ...validCreateDTO, date: new Date(2024, 11, 15) }; // Dec 15, 2024 (Sunday) local

      await expect(appointmentUseCases.create(sundayDTO)).rejects.toThrow('Professional not available at this time');
    });

    it('should throw error when time outside availability range', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '12:00'); // Only morning
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);

      const eveningDTO = { ...validCreateDTO, time: '15:00' }; // Afternoon

      await expect(appointmentUseCases.create(eveningDTO)).rejects.toThrow('Professional not available at this time');
    });

    it('should create appointment without notes', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '18:00'); // Monday
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic cut',
        price: 50,
        durationMinutes: 30,
        icon: 'scissors',
      });
      const mockAppointment = Appointment.create({
        clientId,
        professionalId,
        serviceId,
        date: appointmentDate,
        time: appointmentTime,
        status: AppointmentStatus.SCHEDULED,
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockServiceRepository.findById.mockResolvedValue(mockService);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([]);
      mockProfessionalRepository.findAvailabilitiesByProfessional.mockResolvedValue([mockAvailability]);
      mockAppointmentRepository.save.mockResolvedValue(mockAppointment);

      const dtoWithoutNotes = { ...validCreateDTO };
      delete dtoWithoutNotes.notes;

      const result = await appointmentUseCases.create(dtoWithoutNotes);

      expect(result.notes).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should return appointment when found', async () => {
      const mockAppointment = Appointment.create({
        id: 'appt-123',
        clientId,
        professionalId,
        serviceId,
        date: appointmentDate,
        time: appointmentTime,
        status: AppointmentStatus.SCHEDULED,
      });

      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);

      const result = await appointmentUseCases.findById('appt-123');

      expect(result).toBe(mockAppointment);
      expect(mockAppointmentRepository.findById).toHaveBeenCalledWith('appt-123');
    });

    it('should return null when not found', async () => {
      mockAppointmentRepository.findById.mockResolvedValue(null);

      const result = await appointmentUseCases.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all appointments with filters', async () => {
      const mockAppointments = [
        Appointment.create({ id: '1', clientId, professionalId, serviceId, date: appointmentDate, time: '10:00', status: AppointmentStatus.SCHEDULED }),
        Appointment.create({ id: '2', clientId, professionalId, serviceId, date: appointmentDate, time: '11:00', status: AppointmentStatus.CONFIRMED }),
      ];

      const filters: AppointmentFilters = { professionalId, status: AppointmentStatus.SCHEDULED };
      mockAppointmentRepository.findAll.mockResolvedValue(mockAppointments);

      const result = await appointmentUseCases.findAll(filters);

      expect(result).toEqual(mockAppointments);
      expect(mockAppointmentRepository.findAll).toHaveBeenCalledWith(filters);
    });

    it('should return all appointments when no filters provided', async () => {
      const mockAppointments = [
        Appointment.create({ id: '1', clientId, professionalId, serviceId, date: appointmentDate, time: '10:00', status: AppointmentStatus.SCHEDULED }),
      ];

      mockAppointmentRepository.findAll.mockResolvedValue(mockAppointments);

      const result = await appointmentUseCases.findAll();

      expect(result).toEqual(mockAppointments);
      expect(mockAppointmentRepository.findAll).toHaveBeenCalledWith(undefined);
    });
  });

  describe('findByClientId', () => {
    it('should return appointments for client', async () => {
      const mockAppointments = [
        Appointment.create({ id: '1', clientId, professionalId, serviceId, date: appointmentDate, time: '10:00', status: AppointmentStatus.SCHEDULED }),
      ];

      mockAppointmentRepository.findByClientId.mockResolvedValue(mockAppointments);

      const result = await appointmentUseCases.findByClientId(clientId);

      expect(result).toEqual(mockAppointments);
      expect(mockAppointmentRepository.findByClientId).toHaveBeenCalledWith(clientId);
    });
  });

  describe('findByProfessionalId', () => {
    it('should return appointments for professional', async () => {
      const mockAppointments = [
        Appointment.create({ id: '1', clientId, professionalId, serviceId, date: appointmentDate, time: '10:00', status: AppointmentStatus.SCHEDULED }),
      ];

      mockAppointmentRepository.findByProfessionalId.mockResolvedValue(mockAppointments);

      const result = await appointmentUseCases.findByProfessionalId(professionalId);

      expect(result).toEqual(mockAppointments);
      expect(mockAppointmentRepository.findByProfessionalId).toHaveBeenCalledWith(professionalId);
    });
  });

  describe('update', () => {
    const existingAppointment = Appointment.create({
      id: 'appt-123',
      clientId,
      professionalId,
      serviceId,
      date: appointmentDate,
      time: appointmentTime,
      status: AppointmentStatus.SCHEDULED,
    });

    it('should update appointment date and time (reschedule)', async () => {
      const newDate = new Date('2024-12-16T10:00:00');
      const newTime = '11:00';
      const updateDTO: UpdateAppointmentDTO = { date: newDate, time: newTime };

      const rescheduledAppointment = existingAppointment.reschedule(newDate, newTime);
      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(rescheduledAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.date).toEqual(newDate);
      expect(result.time).toBe(newTime);
      expect(mockAppointmentRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should update only date', async () => {
      const newDate = new Date('2024-12-16T10:00:00');
      const updateDTO: UpdateAppointmentDTO = { date: newDate };

      const rescheduledAppointment = existingAppointment.reschedule(newDate, existingAppointment.time);
      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(rescheduledAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.date).toEqual(newDate);
      expect(result.time).toBe(appointmentTime); // unchanged
    });

    it('should update only time', async () => {
      const newTime = '11:00';
      const updateDTO: UpdateAppointmentDTO = { time: newTime };

      const rescheduledAppointment = existingAppointment.reschedule(existingAppointment.date, newTime);
      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(rescheduledAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.time).toBe(newTime);
      expect(result.date).toEqual(appointmentDate); // unchanged
    });

    it('should confirm appointment', async () => {
      const updateDTO: UpdateAppointmentDTO = { status: AppointmentStatus.CONFIRMED };
      const confirmedAppointment = existingAppointment.confirm();

      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(confirmedAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.status).toBe(AppointmentStatus.CONFIRMED);
    });

    it('should complete appointment (from confirmed)', async () => {
      const confirmedAppointment = existingAppointment.confirm();
      const updateDTO: UpdateAppointmentDTO = { status: AppointmentStatus.COMPLETED };
      const completedAppointment = confirmedAppointment.complete();

      mockAppointmentRepository.findById.mockResolvedValue(confirmedAppointment);
      mockAppointmentRepository.save.mockResolvedValue(completedAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.status).toBe(AppointmentStatus.COMPLETED);
    });

    it('should cancel appointment', async () => {
      const updateDTO: UpdateAppointmentDTO = { status: AppointmentStatus.CANCELLED };
      const cancelledAppointment = existingAppointment.cancel();

      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(cancelledAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should mark appointment as no-show (from confirmed)', async () => {
      const confirmedAppointment = existingAppointment.confirm();
      const updateDTO: UpdateAppointmentDTO = { status: AppointmentStatus.NO_SHOW };
      const noShowAppointment = confirmedAppointment.markNoShow();

      mockAppointmentRepository.findById.mockResolvedValue(confirmedAppointment);
      mockAppointmentRepository.save.mockResolvedValue(noShowAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.status).toBe(AppointmentStatus.NO_SHOW);
    });

    it('should update notes', async () => {
      const updateDTO: UpdateAppointmentDTO = { notes: 'Updated notes' };
      const updatedAppointment = existingAppointment.addNotes('Updated notes');

      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(updatedAppointment);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.notes).toBe('Updated notes');
    });

    it('should throw error when appointment not found', async () => {
      mockAppointmentRepository.findById.mockResolvedValue(null);

      await expect(appointmentUseCases.update('non-existent', { notes: 'test' })).rejects.toThrow('Appointment not found');
    });

    it('should combine multiple updates', async () => {
      const newDate = new Date('2024-12-16T10:00:00');
      const updateDTO: UpdateAppointmentDTO = {
        date: newDate,
        time: '11:00',
        status: AppointmentStatus.CONFIRMED,
        notes: 'Rescheduled and confirmed',
      };

      // First reschedule, then confirm, then add notes
      let updated = existingAppointment.reschedule(newDate, '11:00');
      updated = updated.confirm();
      updated = updated.addNotes('Rescheduled and confirmed');

      mockAppointmentRepository.findById.mockResolvedValue(existingAppointment);
      mockAppointmentRepository.save.mockResolvedValue(updated);

      const result = await appointmentUseCases.update('appt-123', updateDTO);

      expect(result.date).toEqual(newDate);
      expect(result.time).toBe('11:00');
      expect(result.status).toBe(AppointmentStatus.CONFIRMED);
      expect(result.notes).toBe('Rescheduled and confirmed');
    });
  });

  describe('getAvailableSlots', () => {
    const testDate = new Date(2024, 11, 16); // Dec 16, 2024 (Monday) local

    it('should return available slots for professional', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '12:00'); // Monday 9-12
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);

      // Generate expected slots: 09:00, 09:30, 10:00, 10:30, 11:00, 11:30
      const expectedSlots: AvailableSlot[] = [
        { time: '09:00', available: true },
        { time: '09:30', available: true },
        { time: '10:00', available: true },
        { time: '10:30', available: true },
        { time: '11:00', available: true },
        { time: '11:30', available: true },
      ];

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([mockProfessional]);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([]);

      const result = await appointmentUseCases.getAvailableSlots(professionalId, testDate);

      expect(result).toEqual(expectedSlots);
    });

    it('should mark booked slots as unavailable', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '11:00'); // Monday 9-11
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const bookedAppointment = Appointment.create({
        id: 'booked-123',
        clientId: 'other-client',
        professionalId,
        serviceId,
        date: testDate,
        time: '10:00',
        status: AppointmentStatus.SCHEDULED,
      });

      const expectedSlots: AvailableSlot[] = [
        { time: '09:00', available: true },
        { time: '09:30', available: true },
        { time: '10:00', available: false }, // booked
        { time: '10:30', available: true },
      ];

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([mockProfessional]);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([bookedAppointment]);

      const result = await appointmentUseCases.getAvailableSlots(professionalId, testDate);

      expect(result).toEqual(expectedSlots);
    });

    it('should ignore cancelled appointments when checking availability', async () => {
      const mockAvailability = createMockAvailability(1, '09:00', '10:00');
      const mockProfessional = createMockProfessionalWithAvailabilities([mockAvailability]);
      const cancelledAppointment = Appointment.create({
        id: 'cancelled-123',
        clientId: 'other-client',
        professionalId,
        serviceId,
        date: testDate,
        time: '09:30',
        status: AppointmentStatus.CANCELLED,
      });

      const expectedSlots: AvailableSlot[] = [
        { time: '09:00', available: true },
        { time: '09:30', available: true }, // cancelled, so available
      ];

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([mockProfessional]);
      mockAppointmentRepository.findByProfessionalAndDate.mockResolvedValue([cancelledAppointment]);

      const result = await appointmentUseCases.getAvailableSlots(professionalId, testDate);

      expect(result).toEqual(expectedSlots);
    });

    it('should throw error when professional not found', async () => {
      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([]);

      await expect(appointmentUseCases.getAvailableSlots('non-existent', testDate))
        .rejects.toThrow('Professional not found');
    });

    it('should return empty array when no availability for that day', async () => {
      const mockProfessional = createMockProfessionalWithAvailabilities([
        createMockAvailability(0, '09:00', '18:00'), // Sunday only
      ]);

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([mockProfessional]);

      const result = await appointmentUseCases.getAvailableSlots(professionalId, testDate); // Monday

      expect(result).toEqual([]);
    });

    it('should return empty array when availability is inactive', async () => {
      const inactiveAvailability = createMockAvailability(1, '09:00', '18:00', false);
      const mockProfessional = createMockProfessionalWithAvailabilities([inactiveAvailability]);

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue([mockProfessional]);

      const result = await appointmentUseCases.getAvailableSlots(professionalId, testDate);

      expect(result).toEqual([]);
    });
  });

  describe('delete', () => {
    it('should delete appointment successfully', async () => {
      mockAppointmentRepository.delete.mockResolvedValue(undefined);

      await appointmentUseCases.delete('appt-123');

      expect(mockAppointmentRepository.delete).toHaveBeenCalledWith('appt-123');
    });
  });
});