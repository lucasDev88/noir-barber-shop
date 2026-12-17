import { describe, it, expect } from 'vitest';
import { Professional } from '@domain/entities/professional.entity';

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

describe('Professional Entity', () => {
  const validProfessionalProps = {
    userId: 'user-123e4567-e89b-12d3-a456-426614174000',
    bio: 'Barbeiro experiente com 10 anos de experiência',
    role: 'Barbeiro Sênior',
    availabilities: [],
  };

  describe('create', () => {
    it('should create a professional with all required fields', () => {
      const professional = Professional.create(validProfessionalProps);

      expect(professional.id).toBeDefined();
      expect(professional.id).toBeValidUUID();
      expect(professional.userId).toBe(validProfessionalProps.userId);
      expect(professional.bio).toBe(validProfessionalProps.bio);
      expect(professional.role).toBe(validProfessionalProps.role);
      expect(professional.availabilities).toEqual([]);
      expect(professional.createdAt).toBeInstanceOf(Date);
      expect(professional.updatedAt).toBeInstanceOf(Date);
    });

    it('should create professional with availabilities', () => {
      const mockAvailabilities = [{ id: 'avail-1', dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }];
      const professional = Professional.create({ ...validProfessionalProps, availabilities: mockAvailabilities as any });

      expect(professional.availabilities).toEqual(mockAvailabilities);
    });

    it('should create professional without availabilities (undefined)', () => {
      const { availabilities, ...propsWithoutAvailabilities } = validProfessionalProps;
      const professional = Professional.create(propsWithoutAvailabilities);

      expect(professional.availabilities).toBeUndefined();
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct professional from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        userId: 'user-123e4567-e89b-12d3-a456-426614174000',
        bio: 'Persisted bio',
        role: 'Barbeiro Júnior',
        availabilities: [],
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
      };

      const professional = Professional.fromPersistence(persistenceData);

      expect(professional.id).toBe(persistenceData.id);
      expect(professional.userId).toBe(persistenceData.userId);
      expect(professional.bio).toBe(persistenceData.bio);
      expect(professional.role).toBe(persistenceData.role);
      expect(professional.availabilities).toEqual(persistenceData.availabilities);
      expect(professional.createdAt).toEqual(persistenceData.createdAt);
      expect(professional.updatedAt).toEqual(persistenceData.updatedAt);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const professional = Professional.create(validProfessionalProps);

      expect(professional.id).toBeDefined();
      expect(professional.userId).toBe(validProfessionalProps.userId);
      expect(professional.bio).toBe(validProfessionalProps.bio);
      expect(professional.role).toBe(validProfessionalProps.role);
      expect(professional.availabilities).toEqual([]);
      expect(professional.createdAt).toBeInstanceOf(Date);
      expect(professional.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('updateDetails', () => {
    it('should update bio and role', () => {
      const professional = Professional.create(validProfessionalProps);
      const originalUpdatedAt = professional.updatedAt;

      const updatedProfessional = professional.updateDetails({
        bio: 'Nova bio atualizada',
        role: 'Barbeiro Master',
      });

      expect(updatedProfessional.bio).toBe('Nova bio atualizada');
      expect(updatedProfessional.role).toBe('Barbeiro Master');
      expect(updatedProfessional.userId).toBe(validProfessionalProps.userId); // unchanged
      expect(updatedProfessional.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(updatedProfessional.id).toBe(professional.id);
    });

    it('should update only bio', () => {
      const professional = Professional.create(validProfessionalProps);
      const updatedProfessional = professional.updateDetails({ bio: 'Nova bio' });

      expect(updatedProfessional.bio).toBe('Nova bio');
      expect(updatedProfessional.role).toBe(validProfessionalProps.role);
    });

    it('should update only role', () => {
      const professional = Professional.create(validProfessionalProps);
      const updatedProfessional = professional.updateDetails({ role: 'Novo Role' });

      expect(updatedProfessional.role).toBe('Novo Role');
      expect(updatedProfessional.bio).toBe(validProfessionalProps.bio);
    });

    it('should return new instance (immutability)', () => {
      const professional = Professional.create(validProfessionalProps);
      const updatedProfessional = professional.updateDetails({ bio: 'Nova bio' });

      expect(updatedProfessional).not.toBe(professional);
      expect(professional.bio).toBe(validProfessionalProps.bio);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const professional = Professional.create(validProfessionalProps);
      const persistenceData = professional.toPersistence();

      expect(persistenceData).toEqual({
        id: professional.id,
        userId: professional.userId,
        bio: professional.bio,
        role: professional.role,
        availabilities: professional.availabilities,
        createdAt: professional.createdAt,
        updatedAt: professional.updatedAt,
      });
    });
  });

  describe('immutability', () => {
    it('should not mutate original professional on any operation', () => {
      const professional = Professional.create(validProfessionalProps);
      const originalProps = {
        id: professional.id,
        userId: professional.userId,
        bio: professional.bio,
        role: professional.role,
        availabilities: professional.availabilities,
        createdAt: professional.createdAt,
        updatedAt: professional.updatedAt,
      };

      professional.updateDetails({ bio: 'Nova', role: 'Novo Role' });

      expect(professional.id).toBe(originalProps.id);
      expect(professional.userId).toBe(originalProps.userId);
      expect(professional.bio).toBe(originalProps.bio);
      expect(professional.role).toBe(originalProps.role);
      expect(professional.availabilities).toEqual(originalProps.availabilities);
      expect(professional.createdAt).toEqual(originalProps.createdAt);
      expect(professional.updatedAt).toEqual(originalProps.updatedAt);
    });
  });
});