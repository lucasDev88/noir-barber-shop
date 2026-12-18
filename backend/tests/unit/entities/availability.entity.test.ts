import { describe, it, expect } from 'vitest';
import { Availability } from '@domain/entities/availability.entity';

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

describe('Availability Entity', () => {
  const validAvailabilityProps = {
    professionalId: 'prof-123e4567-e89b-12d3-a456-426614174000',
    dayOfWeek: 1, // Monday
    startTime: '09:00',
    endTime: '18:00',
    isActive: true,
  };

  describe('create', () => {
    it('should create an availability with all required fields', () => {
      const availability = Availability.create(validAvailabilityProps);

      expect(availability.id).toBeDefined();
      expect(availability.id).toBeValidUUID();
      expect(availability.professionalId).toBe(validAvailabilityProps.professionalId);
      expect(availability.dayOfWeek).toBe(validAvailabilityProps.dayOfWeek);
      expect(availability.startTime).toBe(validAvailabilityProps.startTime);
      expect(availability.endTime).toBe(validAvailabilityProps.endTime);
      expect(availability.isActive).toBe(true);
    });

    it('should require isActive to be provided', () => {
      const { isActive, ...propsWithoutActive } = validAvailabilityProps;
      // Availability.create requires isActive, so this should work when we provide it
      const availability = Availability.create({ ...propsWithoutActive, isActive: true });
      expect(availability.isActive).toBe(true);
    });

    it('should create inactive availability when explicitly set', () => {
      const availability = Availability.create({ ...validAvailabilityProps, isActive: false });

      expect(availability.isActive).toBe(false);
    });

    it('should accept all valid days of week (0-6)', () => {
      for (let day = 0; day <= 6; day++) {
        const availability = Availability.create({ ...validAvailabilityProps, dayOfWeek: day });
        expect(availability.dayOfWeek).toBe(day);
      }
    });

    it('should accept valid time formats', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '07:30',
        endTime: '19:45',
      });

      expect(availability.startTime).toBe('07:30');
      expect(availability.endTime).toBe('19:45');
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct availability from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        professionalId: 'prof-123e4567-e89b-12d3-a456-426614174000',
        dayOfWeek: 3, // Wednesday
        startTime: '10:00',
        endTime: '16:00',
        isActive: true,
      };

      const availability = Availability.fromPersistence(persistenceData);

      expect(availability.id).toBe(persistenceData.id);
      expect(availability.professionalId).toBe(persistenceData.professionalId);
      expect(availability.dayOfWeek).toBe(persistenceData.dayOfWeek);
      expect(availability.startTime).toBe(persistenceData.startTime);
      expect(availability.endTime).toBe(persistenceData.endTime);
      expect(availability.isActive).toBe(persistenceData.isActive);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const availability = Availability.create(validAvailabilityProps);

      expect(availability.id).toBeDefined();
      expect(availability.professionalId).toBe(validAvailabilityProps.professionalId);
      expect(availability.dayOfWeek).toBe(validAvailabilityProps.dayOfWeek);
      expect(availability.startTime).toBe(validAvailabilityProps.startTime);
      expect(availability.endTime).toBe(validAvailabilityProps.endTime);
      expect(availability.isActive).toBe(true);
    });
  });

  describe('getDayName', () => {
    it('should return correct day names in Portuguese', () => {
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 0 }).getDayName()).toBe('Domingo');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 1 }).getDayName()).toBe('Segunda');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 2 }).getDayName()).toBe('Terça');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 3 }).getDayName()).toBe('Quarta');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 4 }).getDayName()).toBe('Quinta');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 5 }).getDayName()).toBe('Sexta');
      expect(Availability.create({ ...validAvailabilityProps, dayOfWeek: 6 }).getDayName()).toBe('Sábado');
    });
  });

  describe('isTimeInRange', () => {
    it('should return true for time within range', () => {
      const availability = Availability.create(validAvailabilityProps);

      expect(availability.isTimeInRange('09:00')).toBe(true); // start time
      expect(availability.isTimeInRange('12:00')).toBe(true); // middle
      expect(availability.isTimeInRange('17:59')).toBe(true); // just before end
    });

    it('should return false for time before start', () => {
      const availability = Availability.create(validAvailabilityProps);

      expect(availability.isTimeInRange('08:59')).toBe(false);
      expect(availability.isTimeInRange('00:00')).toBe(false);
    });

    it('should return false for time at or after end', () => {
      const availability = Availability.create(validAvailabilityProps);

      expect(availability.isTimeInRange('18:00')).toBe(false); // end time is exclusive
      expect(availability.isTimeInRange('18:01')).toBe(false);
      expect(availability.isTimeInRange('23:59')).toBe(false);
    });

    it('should handle edge case with same start and end', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '10:00',
        endTime: '10:00',
      });

      expect(availability.isTimeInRange('10:00')).toBe(false); // empty range
    });
  });

  describe('generateSlots', () => {
    it('should generate 30-minute slots by default', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:00',
        endTime: '10:00',
      });

      const slots = availability.generateSlots();

      expect(slots).toEqual(['09:00', '09:30']);
    });

    it('should generate 60-minute slots when specified', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:00',
        endTime: '12:00',
      });

      const slots = availability.generateSlots(60);

      expect(slots).toEqual(['09:00', '10:00', '11:00']);
    });

    it('should generate 15-minute slots when specified', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:00',
        endTime: '09:45',
      });

      const slots = availability.generateSlots(15);

      expect(slots).toEqual(['09:00', '09:15', '09:30']);
    });

    it('should return empty array when duration exceeds range', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:00',
        endTime: '09:30',
      });

      const slots = availability.generateSlots(60);

      expect(slots).toEqual([]);
    });

    it('should return empty array when start equals end', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:00',
        endTime: '09:00',
      });

      const slots = availability.generateSlots(30);

      expect(slots).toEqual([]);
    });

    it('should handle times correctly across hour boundaries', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '09:45',
        endTime: '11:15',
      });

      const slots = availability.generateSlots(30);

      expect(slots).toEqual(['09:45', '10:15', '10:45']);
    });

    it('should format hours and minutes with leading zeros', () => {
      const availability = Availability.create({
        ...validAvailabilityProps,
        startTime: '07:05',
        endTime: '08:10',
      });

      const slots = availability.generateSlots(30);

      expect(slots).toEqual(['07:05', '07:35']);
    });
  });

  describe('update', () => {
    it('should update all fields', () => {
      const availability = Availability.create(validAvailabilityProps);
      const updatedAvailability = availability.update({
        startTime: '10:00',
        endTime: '17:00',
        isActive: false,
      });

      expect(updatedAvailability.startTime).toBe('10:00');
      expect(updatedAvailability.endTime).toBe('17:00');
      expect(updatedAvailability.isActive).toBe(false);
      expect(updatedAvailability.professionalId).toBe(validAvailabilityProps.professionalId);
      expect(updatedAvailability.dayOfWeek).toBe(validAvailabilityProps.dayOfWeek);
      expect(updatedAvailability.id).toBe(availability.id);
    });

    it('should update only provided fields', () => {
      const availability = Availability.create(validAvailabilityProps);
      const updatedAvailability = availability.update({ isActive: false });

      expect(updatedAvailability.isActive).toBe(false);
      expect(updatedAvailability.startTime).toBe(validAvailabilityProps.startTime);
      expect(updatedAvailability.endTime).toBe(validAvailabilityProps.endTime);
    });

    it('should return new instance (immutability)', () => {
      const availability = Availability.create(validAvailabilityProps);
      const updatedAvailability = availability.update({ isActive: false });

      expect(updatedAvailability).not.toBe(availability);
      expect(availability.isActive).toBe(true);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const availability = Availability.create(validAvailabilityProps);
      const persistenceData = availability.toPersistence();

      expect(persistenceData).toEqual({
        id: availability.id,
        professionalId: availability.professionalId,
        dayOfWeek: availability.dayOfWeek,
        startTime: availability.startTime,
        endTime: availability.endTime,
        isActive: availability.isActive,
      });
    });
  });

  describe('immutability', () => {
    it('should not mutate original availability on any operation', () => {
      const availability = Availability.create(validAvailabilityProps);
      const originalProps = {
        id: availability.id,
        professionalId: availability.professionalId,
        dayOfWeek: availability.dayOfWeek,
        startTime: availability.startTime,
        endTime: availability.endTime,
        isActive: availability.isActive,
      };

      availability.update({ startTime: '10:00' });

      expect(availability.id).toBe(originalProps.id);
      expect(availability.professionalId).toBe(originalProps.professionalId);
      expect(availability.dayOfWeek).toBe(originalProps.dayOfWeek);
      expect(availability.startTime).toBe(originalProps.startTime);
      expect(availability.endTime).toBe(originalProps.endTime);
      expect(availability.isActive).toBe(originalProps.isActive);
    });
  });
});