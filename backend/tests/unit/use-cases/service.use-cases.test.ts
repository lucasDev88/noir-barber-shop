import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Service } from '@domain/entities/service.entity';
import { ServiceUseCases, CreateServiceDTO, UpdateServiceDTO } from '@application/use-cases/service.use-cases';
import { ServiceRepository } from '@domain/repositories/service.repository';

// Mock ServiceRepository
const createMockServiceRepository = () => ({
  findById: vi.fn(),
  findAll: vi.fn(),
  findPopular: vi.fn(),
  findByIds: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
});

describe('ServiceUseCases', () => {
  let serviceUseCases: ServiceUseCases;
  let mockServiceRepository: ReturnType<typeof createMockServiceRepository>;

  beforeEach(() => {
    mockServiceRepository = createMockServiceRepository();
    serviceUseCases = new ServiceUseCases(mockServiceRepository as unknown as ServiceRepository);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    const validCreateDTO: CreateServiceDTO = {
      name: 'Haircut',
      description: 'Classic haircut service',
      price: 50.00,
      durationMinutes: 30,
      icon: 'scissors',
      imageUrl: 'https://example.com/haircut.jpg',
      popular: false,
      isActive: true,
    };

    it('should create a new service successfully', async () => {
      const mockService = Service.create({
        name: validCreateDTO.name,
        description: validCreateDTO.description,
        price: validCreateDTO.price,
        durationMinutes: validCreateDTO.durationMinutes,
        icon: validCreateDTO.icon,
        imageUrl: validCreateDTO.imageUrl,
        popular: validCreateDTO.popular,
        isActive: validCreateDTO.isActive,
        professionalId: 'prof-123',
      });

      mockServiceRepository.save.mockResolvedValue(mockService);

      const result = await serviceUseCases.create(validCreateDTO);

      expect(result).toBeInstanceOf(Service);
      expect(result.name).toBe(validCreateDTO.name);
      expect(result.description).toBe(validCreateDTO.description);
      expect(result.price).toBe(validCreateDTO.price);
      expect(result.durationMinutes).toBe(validCreateDTO.durationMinutes);
      expect(result.icon).toBe(validCreateDTO.icon);
      expect(result.imageUrl).toBe(validCreateDTO.imageUrl);
      expect(result.popular).toBe(validCreateDTO.popular);
      expect(result.isActive).toBe(validCreateDTO.isActive);
      expect(mockServiceRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should use default values for optional fields', async () => {
      const dtoWithoutOptionals: CreateServiceDTO = {
        name: 'Beard Trim',
        description: 'Beard trimming service',
        price: 25.00,
        durationMinutes: 15,
        icon: 'beard',
      };

      const mockService = Service.create({
        ...dtoWithoutOptionals,
        popular: false,
        isActive: true,
        professionalId: 'prof-123',
      });

      mockServiceRepository.save.mockResolvedValue(mockService);

      const result = await serviceUseCases.create(dtoWithoutOptionals);

      expect(result.popular).toBe(false);
      expect(result.isActive).toBe(true);
    });

    it('should create service with all provided fields', async () => {
      const dtoWithAllFields: CreateServiceDTO = {
        name: 'Premium Cut',
        description: 'Premium haircut service',
        price: 80.00,
        durationMinutes: 60,
        icon: 'crown',
        imageUrl: 'https://example.com/premium.jpg',
        popular: true,
        isActive: true,
      };

      const mockService = Service.create({
        ...dtoWithAllFields,
        popular: true,
        isActive: true,
      });

      mockServiceRepository.save.mockResolvedValue(mockService);

      const result = await serviceUseCases.create(dtoWithAllFields);

      expect(result.name).toBe('Premium Cut');
      expect(result.price).toBe(80.00);
      expect(result.durationMinutes).toBe(60);
      expect(result.icon).toBe('crown');
      expect(result.imageUrl).toBe('https://example.com/premium.jpg');
      expect(result.popular).toBe(true);
      expect(result.isActive).toBe(true);
    });
  });

  describe('findById', () => {
    it('should return service when found', async () => {
      const mockService = Service.create({
        name: 'Haircut',
        description: 'Classic haircut',
        price: 50.00,
        durationMinutes: 30,
        icon: 'scissors',
        professionalId: 'prof-123',
      });

      mockServiceRepository.findById.mockResolvedValue(mockService);

      const result = await serviceUseCases.findById('service-123');

      expect(result).toBe(mockService);
      expect(mockServiceRepository.findById).toHaveBeenCalledWith('service-123');
    });

    it('should return null when service not found', async () => {
      mockServiceRepository.findById.mockResolvedValue(null);

      const result = await serviceUseCases.findById('non-existent');

      expect(result).toBeNull();
      expect(mockServiceRepository.findById).toHaveBeenCalledWith('non-existent');
    });
  });

  describe('findAll', () => {
    it('should return all active services by default', async () => {
      const mockServices = [
        Service.create({ name: 'Haircut', description: 'Cut', price: 50, durationMinutes: 30, icon: 'scissors', professionalId: 'p1' }),
        Service.create({ name: 'Beard', description: 'Trim', price: 25, durationMinutes: 15, icon: 'beard', professionalId: 'p1' }),
      ];

      mockServiceRepository.findAll.mockResolvedValue(mockServices);

      const result = await serviceUseCases.findAll();

      expect(result).toEqual(mockServices);
      expect(mockServiceRepository.findAll).toHaveBeenCalledWith(false);
    });

    it('should return all services including inactive when requested', async () => {
      const mockServices = [
        Service.create({ name: 'Haircut', description: 'Cut', price: 50, durationMinutes: 30, icon: 'scissors', professionalId: 'p1', isActive: true }),
        Service.create({ name: 'Old Service', description: 'Old', price: 30, durationMinutes: 20, icon: 'old', professionalId: 'p1', isActive: false }),
      ];

      mockServiceRepository.findAll.mockResolvedValue(mockServices);

      const result = await serviceUseCases.findAll(true);

      expect(result).toEqual(mockServices);
      expect(mockServiceRepository.findAll).toHaveBeenCalledWith(true);
    });
  });

  describe('findPopular', () => {
    it('should return popular services', async () => {
      const mockServices = [
        Service.create({ name: 'Premium Cut', description: 'Premium', price: 80, durationMinutes: 60, icon: 'star', professionalId: 'p1', popular: true }),
      ];

      mockServiceRepository.findPopular.mockResolvedValue(mockServices);

      const result = await serviceUseCases.findPopular();

      expect(result).toEqual(mockServices);
      expect(mockServiceRepository.findPopular).toHaveBeenCalledTimes(1);
    });
  });

  describe('update', () => {
    const existingService = Service.create({
      id: 'service-123',
      name: 'Haircut',
      description: 'Classic haircut',
      price: 50.00,
      durationMinutes: 30,
      icon: 'scissors',
      professionalId: 'prof-123',
    });

    it('should update service successfully', async () => {
      const updateDTO: UpdateServiceDTO = {
        name: 'Premium Haircut',
        price: 70.00,
        durationMinutes: 45,
      };

      const updatedService = existingService.updateDetails(updateDTO);
      mockServiceRepository.findById.mockResolvedValue(existingService);
      mockServiceRepository.save.mockResolvedValue(updatedService);

      const result = await serviceUseCases.update('service-123', updateDTO);

      expect(result.name).toBe('Premium Haircut');
      expect(result.price).toBe(70.00);
      expect(result.durationMinutes).toBe(45);
      expect(result.description).toBe('Classic haircut'); // unchanged
      expect(mockServiceRepository.findById).toHaveBeenCalledWith('service-123');
      expect(mockServiceRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should throw error when service not found', async () => {
      mockServiceRepository.findById.mockResolvedValue(null);

      await expect(serviceUseCases.update('non-existent', { name: 'New Name' })).rejects.toThrow('Service not found');
      expect(mockServiceRepository.findById).toHaveBeenCalledWith('non-existent');
      expect(mockServiceRepository.save).not.toHaveBeenCalled();
    });

    it('should update isActive status', async () => {
      const updatedService = existingService.updateDetails({ isActive: false });
      mockServiceRepository.findById.mockResolvedValue(existingService);
      mockServiceRepository.save.mockResolvedValue(updatedService);

      const result = await serviceUseCases.update('service-123', { isActive: false });

      expect(result.isActive).toBe(false);
    });

    it('should update imageUrl to null', async () => {
      const serviceWithImage = Service.create({
        ...existingService.toPersistence(),
        imageUrl: 'https://example.com/image.jpg',
      });
      const updatedService = serviceWithImage.updateDetails({ imageUrl: null });
      mockServiceRepository.findById.mockResolvedValue(serviceWithImage);
      mockServiceRepository.save.mockResolvedValue(updatedService);

      const result = await serviceUseCases.update('service-123', { imageUrl: null });

      expect(result.imageUrl).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete service successfully', async () => {
      mockServiceRepository.delete.mockResolvedValue(undefined);

      await serviceUseCases.delete('service-123');

      expect(mockServiceRepository.delete).toHaveBeenCalledWith('service-123');
    });

    it('should propagate repository errors', async () => {
      const error = new Error('Database error');
      mockServiceRepository.delete.mockRejectedValue(error);

      await expect(serviceUseCases.delete('service-123')).rejects.toThrow('Database error');
    });
  });
});