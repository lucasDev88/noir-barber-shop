import { describe, it, expect } from 'vitest';
import { Service } from '@domain/entities/service.entity';

// Add custom matchers for this test file
import { expect as vitestExpect } from 'vitest';

vitestExpect.extend({
  toBeValidUUID(received: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = uuidRegex.test(received);
    return {
      pass,
      message: () => pass
        ? `expected ${received} not to be a valid UUID`
        : `expected ${received} to be a valid UUID`,
    };
  },
});

declare global {
  namespace Vi {
    interface Jest {
      toBeValidUUID(): void;
    }
  }
}

describe('Service Entity', () => {
  const validServiceProps = {
    name: 'Corte de Cabelo',
    description: 'Corte de cabelo masculino completo',
    price: 5000, // R$ 50,00 in cents
    durationMinutes: 30,
    icon: 'scissors',
    imageUrl: 'https://example.com/service.jpg',
    popular: true,
    isActive: true,
  };

  describe('create', () => {
    it('should create a service with all required fields', () => {
      const service = Service.create(validServiceProps);

      expect(service.id).toBeDefined();
      expect(service.id).toBeValidUUID();
      expect(service.name).toBe(validServiceProps.name);
      expect(service.description).toBe(validServiceProps.description);
      expect(service.price).toBe(validServiceProps.price);
      expect(service.durationMinutes).toBe(validServiceProps.durationMinutes);
      expect(service.icon).toBe(validServiceProps.icon);
      expect(service.imageUrl).toBe(validServiceProps.imageUrl);
      expect(service.popular).toBe(true);
      expect(service.isActive).toBe(true);
      expect(service.createdAt).toBeInstanceOf(Date);
      expect(service.updatedAt).toBeInstanceOf(Date);
    });

    it('should create service with optional imageUrl as null', () => {
      const service = Service.create({ ...validServiceProps, imageUrl: null });

      expect(service.imageUrl).toBeNull();
    });

    it('should create service with undefined optional fields', () => {
      const service = Service.create({ ...validServiceProps, imageUrl: undefined });

      expect(service.imageUrl).toBeUndefined();
    });

    it('should create inactive service when explicitly set', () => {
      const service = Service.create({ ...validServiceProps, isActive: false });

      expect(service.isActive).toBe(false);
    });

    it('should create non-popular service when explicitly set', () => {
      const service = Service.create({ ...validServiceProps, popular: false });

      expect(service.popular).toBe(false);
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct service from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Barba Completa',
        description: 'Aparar e modelar barba',
        price: 3500,
        durationMinutes: 45,
        icon: 'beard',
        imageUrl: 'https://example.com/barba.jpg',
        popular: false,
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
      };

      const service = Service.fromPersistence(persistenceData);

      expect(service.id).toBe(persistenceData.id);
      expect(service.name).toBe(persistenceData.name);
      expect(service.description).toBe(persistenceData.description);
      expect(service.price).toBe(persistenceData.price);
      expect(service.durationMinutes).toBe(persistenceData.durationMinutes);
      expect(service.icon).toBe(persistenceData.icon);
      expect(service.imageUrl).toBe(persistenceData.imageUrl);
      expect(service.popular).toBe(persistenceData.popular);
      expect(service.isActive).toBe(persistenceData.isActive);
      expect(service.createdAt).toEqual(persistenceData.createdAt);
      expect(service.updatedAt).toEqual(persistenceData.updatedAt);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const service = Service.create(validServiceProps);

      expect(service.id).toBeDefined();
      expect(service.name).toBe(validServiceProps.name);
      expect(service.description).toBe(validServiceProps.description);
      expect(service.price).toBe(validServiceProps.price);
      expect(service.durationMinutes).toBe(validServiceProps.durationMinutes);
      expect(service.icon).toBe(validServiceProps.icon);
      expect(service.imageUrl).toBe(validServiceProps.imageUrl);
      expect(service.popular).toBe(true);
      expect(service.isActive).toBe(true);
      expect(service.createdAt).toBeInstanceOf(Date);
      expect(service.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('priceFormatted', () => {
    it('should format price in BRL correctly', () => {
      const service = Service.create({ ...validServiceProps, price: 5000 });
      // The formatted string may contain a non-breaking space
      expect(service.priceFormatted).toMatch(/R\$\s*50,00/);
    });

    it('should format different prices correctly', () => {
      expect(Service.create({ ...validServiceProps, price: 100 }).priceFormatted).toMatch(/R\$\s*1,00/);
      expect(Service.create({ ...validServiceProps, price: 1500 }).priceFormatted).toMatch(/R\$\s*15,00/);
      expect(Service.create({ ...validServiceProps, price: 12345 }).priceFormatted).toMatch(/R\$\s*123,45/);
      expect(Service.create({ ...validServiceProps, price: 0 }).priceFormatted).toMatch(/R\$\s*0,00/);
    });
  });

  describe('updateDetails', () => {
    it('should update all fields', () => {
      const service = Service.create(validServiceProps);
      const originalUpdatedAt = service.updatedAt;

      const updatedService = service.updateDetails({
        name: 'Corte Premium',
        description: 'Corte com lavagem e hidratação',
        price: 8000,
        durationMinutes: 60,
        icon: 'crown',
        imageUrl: 'https://example.com/premium.jpg',
        popular: false,
        isActive: false,
      });

      expect(updatedService.name).toBe('Corte Premium');
      expect(updatedService.description).toBe('Corte com lavagem e hidratação');
      expect(updatedService.price).toBe(8000);
      expect(updatedService.durationMinutes).toBe(60);
      expect(updatedService.icon).toBe('crown');
      expect(updatedService.imageUrl).toBe('https://example.com/premium.jpg');
      expect(updatedService.popular).toBe(false);
      expect(updatedService.isActive).toBe(false);
      expect(updatedService.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(updatedService.id).toBe(service.id);
    });

    it('should update only provided fields', () => {
      const service = Service.create(validServiceProps);
      const updatedService = service.updateDetails({ name: 'Novo Nome' });

      expect(updatedService.name).toBe('Novo Nome');
      expect(updatedService.description).toBe(validServiceProps.description);
      expect(updatedService.price).toBe(validServiceProps.price);
      expect(updatedService.durationMinutes).toBe(validServiceProps.durationMinutes);
      expect(updatedService.icon).toBe(validServiceProps.icon);
      expect(updatedService.imageUrl).toBe(validServiceProps.imageUrl);
      expect(updatedService.popular).toBe(validServiceProps.popular);
      expect(updatedService.isActive).toBe(validServiceProps.isActive);
    });

    it('should allow setting imageUrl to null', () => {
      const service = Service.create(validServiceProps);
      const updatedService = service.updateDetails({ imageUrl: null });

      expect(updatedService.imageUrl).toBeNull();
    });

    it('should return new instance (immutability)', () => {
      const service = Service.create(validServiceProps);
      const updatedService = service.updateDetails({ name: 'Novo Nome' });

      expect(updatedService).not.toBe(service);
      expect(service.name).toBe(validServiceProps.name);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const service = Service.create(validServiceProps);
      const persistenceData = service.toPersistence();

      expect(persistenceData).toEqual({
        id: service.id,
        name: service.name,
        description: service.description,
        price: service.price,
        durationMinutes: service.durationMinutes,
        icon: service.icon,
        imageUrl: service.imageUrl,
        popular: service.popular,
        isActive: service.isActive,
        createdAt: service.createdAt,
        updatedAt: service.updatedAt,
      });
    });
  });

  describe('immutability', () => {
    it('should not mutate original service on any operation', () => {
      const service = Service.create(validServiceProps);
      const originalProps = {
        id: service.id,
        name: service.name,
        description: service.description,
        price: service.price,
        durationMinutes: service.durationMinutes,
        icon: service.icon,
        imageUrl: service.imageUrl,
        popular: service.popular,
        isActive: service.isActive,
        createdAt: service.createdAt,
        updatedAt: service.updatedAt,
      };

      service.updateDetails({ name: 'Novo' });

      expect(service.id).toBe(originalProps.id);
      expect(service.name).toBe(originalProps.name);
      expect(service.description).toBe(originalProps.description);
      expect(service.price).toBe(originalProps.price);
      expect(service.durationMinutes).toBe(originalProps.durationMinutes);
      expect(service.icon).toBe(originalProps.icon);
      expect(service.imageUrl).toBe(originalProps.imageUrl);
      expect(service.popular).toBe(originalProps.popular);
      expect(service.isActive).toBe(originalProps.isActive);
      expect(service.createdAt).toEqual(originalProps.createdAt);
      expect(service.updatedAt).toEqual(originalProps.updatedAt);
    });
  });
});