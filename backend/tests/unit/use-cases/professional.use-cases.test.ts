import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Professional } from '@domain/entities/professional.entity';
import { Availability } from '@domain/entities/availability.entity';
import { ProfessionalUseCases, CreateProfessionalDTO, UpdateProfessionalDTO } from '@application/use-cases/professional.use-cases';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';

// Mock ProfessionalRepository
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

describe('ProfessionalUseCases', () => {
  let professionalUseCases: ProfessionalUseCases;
  let mockProfessionalRepository: ReturnType<typeof createMockProfessionalRepository>;

  beforeEach(() => {
    mockProfessionalRepository = createMockProfessionalRepository();
    professionalUseCases = new ProfessionalUseCases(mockProfessionalRepository as unknown as ProfessionalRepository);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    const validCreateDTO: CreateProfessionalDTO = {
      userId: 'user-123',
      bio: 'Experienced barber with 10+ years',
      role: 'Barber',
      specialties: ['Haircut', 'Beard', 'Fade'],
      serviceIds: ['service-1', 'service-2'],
      availabilities: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
      ],
    };

    it('should create a new professional successfully', async () => {
      const mockProfessional = Professional.create({
        userId: validCreateDTO.userId,
        bio: validCreateDTO.bio,
        role: validCreateDTO.role,
      });

      mockProfessionalRepository.save.mockResolvedValue(mockProfessional);

      const result = await professionalUseCases.create(validCreateDTO);

      expect(result).toBeInstanceOf(Professional);
      expect(result.userId).toBe(validCreateDTO.userId);
      expect(result.bio).toBe(validCreateDTO.bio);
      expect(result.role).toBe(validCreateDTO.role);
      expect(mockProfessionalRepository.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('findById', () => {
    it('should return professional when found', async () => {
      const mockProfessional = Professional.create({
        id: 'prof-123',
        userId: 'user-123',
        bio: 'Experienced barber',
        role: 'Barber',
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);

      const result = await professionalUseCases.findById('prof-123');

      expect(result).toBe(mockProfessional);
      expect(mockProfessionalRepository.findById).toHaveBeenCalledWith('prof-123');
    });

    it('should return null when professional not found', async () => {
      mockProfessionalRepository.findById.mockResolvedValue(null);

      const result = await professionalUseCases.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return professional when found by userId', async () => {
      const mockProfessional = Professional.create({
        userId: 'user-123',
        bio: 'Experienced barber',
        role: 'Barber',
      });

      mockProfessionalRepository.findByUserId.mockResolvedValue(mockProfessional);

      const result = await professionalUseCases.findByUserId('user-123');

      expect(result).toBe(mockProfessional);
      expect(mockProfessionalRepository.findByUserId).toHaveBeenCalledWith('user-123');
    });

    it('should return null when professional not found for userId', async () => {
      mockProfessionalRepository.findByUserId.mockResolvedValue(null);

      const result = await professionalUseCases.findByUserId('non-existent-user');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all professionals', async () => {
      const mockProfessionals = [
        Professional.create({ userId: 'user-1', bio: 'Barber 1', role: 'Barber' }),
        Professional.create({ userId: 'user-2', bio: 'Barber 2', role: 'Senior Barber' }),
      ];

      mockProfessionalRepository.findAll.mockResolvedValue(mockProfessionals);

      const result = await professionalUseCases.findAll();

      expect(result).toEqual(mockProfessionals);
      expect(mockProfessionalRepository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findWithServices', () => {
    it('should return professionals with their services', async () => {
      const mockProfessionals = [
        Professional.create({ userId: 'user-1', bio: 'Barber 1', role: 'Barber' }),
      ];

      mockProfessionalRepository.findWithServices.mockResolvedValue(mockProfessionals);

      const result = await professionalUseCases.findWithServices();

      expect(result).toEqual(mockProfessionals);
      expect(mockProfessionalRepository.findWithServices).toHaveBeenCalledTimes(1);
    });
  });

  describe('findWithAvailabilities', () => {
    it('should return professionals with their availabilities', async () => {
      const mockProfessionals = [
        Professional.create({ userId: 'user-1', bio: 'Barber 1', role: 'Barber' }),
      ];

      mockProfessionalRepository.findWithAvailabilities.mockResolvedValue(mockProfessionals);

      const result = await professionalUseCases.findWithAvailabilities();

      expect(result).toEqual(mockProfessionals);
      expect(mockProfessionalRepository.findWithAvailabilities).toHaveBeenCalledTimes(1);
    });
  });

  describe('update', () => {
    const existingProfessional = Professional.create({
      id: 'prof-123',
      userId: 'user-123',
      bio: 'Experienced barber',
      role: 'Barber',
    });

    it('should update professional successfully', async () => {
      const updateDTO: UpdateProfessionalDTO = {
        bio: 'Master barber with 15+ years experience',
        role: 'Senior Barber',
      };

      const updatedProfessional = existingProfessional.updateDetails(updateDTO);
      mockProfessionalRepository.findById.mockResolvedValue(existingProfessional);
      mockProfessionalRepository.save.mockResolvedValue(updatedProfessional);

      const result = await professionalUseCases.update('prof-123', updateDTO);

      expect(result.bio).toBe('Master barber with 15+ years experience');
      expect(result.role).toBe('Senior Barber');
      expect(mockProfessionalRepository.findById).toHaveBeenCalledWith('prof-123');
      expect(mockProfessionalRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should throw error when professional not found', async () => {
      mockProfessionalRepository.findById.mockResolvedValue(null);

      await expect(professionalUseCases.update('non-existent', { bio: 'New bio' })).rejects.toThrow('Professional not found');
      expect(mockProfessionalRepository.save).not.toHaveBeenCalled();
    });

    it('should update only provided fields', async () => {
      const updatedProfessional = existingProfessional.updateDetails({ bio: 'Updated bio only' });
      mockProfessionalRepository.findById.mockResolvedValue(existingProfessional);
      mockProfessionalRepository.save.mockResolvedValue(updatedProfessional);

      const result = await professionalUseCases.update('prof-123', { bio: 'Updated bio only' });

      expect(result.bio).toBe('Updated bio only');
      expect(result.role).toBe('Barber'); // unchanged
    });
  });

  describe('addAvailability', () => {
    const mockProfessional = Professional.create({
      id: 'prof-123',
      userId: 'user-123',
      bio: 'Experienced barber',
      role: 'Barber',
    });

    it('should add availability successfully', async () => {
      const availabilityData = {
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '18:00',
        isActive: true,
      };

      const newAvailability = Availability.create({
        ...availabilityData,
        professionalId: 'prof-123',
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockProfessionalRepository.saveAvailability.mockResolvedValue(newAvailability);

      const result = await professionalUseCases.addAvailability('prof-123', availabilityData);

      expect(result).toBeInstanceOf(Availability);
      expect(result.professionalId).toBe('prof-123');
      expect(result.dayOfWeek).toBe(1);
      expect(result.startTime).toBe('09:00');
      expect(result.endTime).toBe('18:00');
      expect(result.isActive).toBe(true);
      expect(mockProfessionalRepository.findById).toHaveBeenCalledWith('prof-123');
      expect(mockProfessionalRepository.saveAvailability).toHaveBeenCalledTimes(1);
    });

    it('should throw error when professional not found', async () => {
      mockProfessionalRepository.findById.mockResolvedValue(null);

      await expect(
        professionalUseCases.addAvailability('non-existent', { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' })
      ).rejects.toThrow('Professional not found');
    });

    it('should default isActive to true when not provided', async () => {
      const availabilityData = {
        dayOfWeek: 3,
        startTime: '10:00',
        endTime: '16:00',
      };

      const newAvailability = Availability.create({
        ...availabilityData,
        isActive: true,
        professionalId: 'prof-123',
      });

      mockProfessionalRepository.findById.mockResolvedValue(mockProfessional);
      mockProfessionalRepository.saveAvailability.mockResolvedValue(newAvailability);

      const result = await professionalUseCases.addAvailability('prof-123', availabilityData);

      expect(result.isActive).toBe(true);
    });
  });

  describe('removeAvailability', () => {
    it('should remove availability successfully', async () => {
      mockProfessionalRepository.deleteAvailability.mockResolvedValue(undefined);

      await professionalUseCases.removeAvailability('avail-123');

      expect(mockProfessionalRepository.deleteAvailability).toHaveBeenCalledWith('avail-123');
    });
  });

  describe('delete', () => {
    it('should delete professional successfully', async () => {
      mockProfessionalRepository.delete.mockResolvedValue(undefined);

      await professionalUseCases.delete('prof-123');

      expect(mockProfessionalRepository.delete).toHaveBeenCalledWith('prof-123');
    });
  });
});