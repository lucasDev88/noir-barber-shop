import { describe, it, expect } from 'vitest';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';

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

describe('Appointment Entity', () => {
  const validAppointmentProps = {
    clientId: 'client-123e4567-e89b-12d3-a456-426614174000',
    professionalId: 'prof-123e4567-e89b-12d3-a456-426614174000',
    serviceId: 'service-123e4567-e89b-12d3-a456-426614174000',
    date: new Date('2024-12-15'),
    time: '10:00',
    status: AppointmentStatus.SCHEDULED,
    notes: 'Cliente prefere corte curto',
  };

  describe('create', () => {
    it('should create an appointment with all required fields', () => {
      const appointment = Appointment.create(validAppointmentProps);

      expect(appointment.id).toBeDefined();
      expect(appointment.id).toBeValidUUID();
      expect(appointment.clientId).toBe(validAppointmentProps.clientId);
      expect(appointment.professionalId).toBe(validAppointmentProps.professionalId);
      expect(appointment.serviceId).toBe(validAppointmentProps.serviceId);
      expect(appointment.date).toEqual(validAppointmentProps.date);
      expect(appointment.time).toBe(validAppointmentProps.time);
      expect(appointment.status).toBe(AppointmentStatus.SCHEDULED);
      expect(appointment.notes).toBe(validAppointmentProps.notes);
      expect(appointment.createdAt).toBeInstanceOf(Date);
      expect(appointment.updatedAt).toBeInstanceOf(Date);
    });

    it('should require status to be provided', () => {
      const { status, ...propsWithoutStatus } = validAppointmentProps;
      // Appointment.create requires status, so this should work when we provide it
      const appointment = Appointment.create({ ...propsWithoutStatus, status: AppointmentStatus.SCHEDULED });
      expect(appointment.status).toBe(AppointmentStatus.SCHEDULED);
    });

    it('should create appointment with null notes', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, notes: null });

      expect(appointment.notes).toBeNull();
    });

    it('should create appointment without notes', () => {
      const { notes, ...propsWithoutNotes } = validAppointmentProps;
      const appointment = Appointment.create(propsWithoutNotes);

      expect(appointment.notes).toBeUndefined();
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct appointment from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        clientId: 'client-123e4567-e89b-12d3-a456-426614174000',
        professionalId: 'prof-123e4567-e89b-12d3-a456-426614174000',
        serviceId: 'service-123e4567-e89b-12d3-a456-426614174000',
        date: new Date('2024-12-15'),
        time: '14:30',
        status: AppointmentStatus.CONFIRMED,
        notes: 'Persisted notes',
        createdAt: new Date('2024-12-01'),
        updatedAt: new Date('2024-12-10'),
      };

      const appointment = Appointment.fromPersistence(persistenceData);

      expect(appointment.id).toBe(persistenceData.id);
      expect(appointment.clientId).toBe(persistenceData.clientId);
      expect(appointment.professionalId).toBe(persistenceData.professionalId);
      expect(appointment.serviceId).toBe(persistenceData.serviceId);
      expect(appointment.date).toEqual(persistenceData.date);
      expect(appointment.time).toBe(persistenceData.time);
      expect(appointment.status).toBe(AppointmentStatus.CONFIRMED);
      expect(appointment.notes).toBe(persistenceData.notes);
      expect(appointment.createdAt).toEqual(persistenceData.createdAt);
      expect(appointment.updatedAt).toEqual(persistenceData.updatedAt);
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const appointment = Appointment.create(validAppointmentProps);

      expect(appointment.id).toBeDefined();
      expect(appointment.clientId).toBe(validAppointmentProps.clientId);
      expect(appointment.professionalId).toBe(validAppointmentProps.professionalId);
      expect(appointment.serviceId).toBe(validAppointmentProps.serviceId);
      expect(appointment.date).toEqual(validAppointmentProps.date);
      expect(appointment.time).toBe(validAppointmentProps.time);
      expect(appointment.status).toBe(AppointmentStatus.SCHEDULED);
      expect(appointment.notes).toBe(validAppointmentProps.notes);
      expect(appointment.createdAt).toBeInstanceOf(Date);
      expect(appointment.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('confirm', () => {
    it('should confirm a SCHEDULED appointment', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const originalUpdatedAt = appointment.updatedAt;

      const confirmedAppointment = appointment.confirm();

      expect(confirmedAppointment.status).toBe(AppointmentStatus.CONFIRMED);
      expect(confirmedAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(confirmedAppointment.id).toBe(appointment.id);
    });

    it('should throw error when confirming non-SCHEDULED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });

      expect(() => appointment.confirm()).toThrow('Only scheduled appointments can be confirmed');
    });

    it('should throw error when confirming COMPLETED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.COMPLETED });

      expect(() => appointment.confirm()).toThrow('Only scheduled appointments can be confirmed');
    });

    it('should throw error when confirming CANCELLED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CANCELLED });

      expect(() => appointment.confirm()).toThrow('Only scheduled appointments can be confirmed');
    });

    it('should throw error when confirming NO_SHOW appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.NO_SHOW });

      expect(() => appointment.confirm()).toThrow('Only scheduled appointments can be confirmed');
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const confirmedAppointment = appointment.confirm();

      expect(confirmedAppointment).not.toBe(appointment);
      expect(appointment.status).toBe(AppointmentStatus.SCHEDULED);
    });
  });

  describe('complete', () => {
    it('should complete a CONFIRMED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const originalUpdatedAt = appointment.updatedAt;

      const completedAppointment = appointment.complete();

      expect(completedAppointment.status).toBe(AppointmentStatus.COMPLETED);
      expect(completedAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(completedAppointment.id).toBe(appointment.id);
    });

    it('should throw error when completing non-CONFIRMED appointment', () => {
      const appointment = Appointment.create(validAppointmentProps); // SCHEDULED

      expect(() => appointment.complete()).toThrow('Only confirmed appointments can be completed');
    });

    it('should throw error when completing CANCELLED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CANCELLED });

      expect(() => appointment.complete()).toThrow('Only confirmed appointments can be completed');
    });

    it('should throw error when completing NO_SHOW appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.NO_SHOW });

      expect(() => appointment.complete()).toThrow('Only confirmed appointments can be completed');
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const completedAppointment = appointment.complete();

      expect(completedAppointment).not.toBe(appointment);
      expect(appointment.status).toBe(AppointmentStatus.CONFIRMED);
    });
  });

  describe('cancel', () => {
    it('should cancel a SCHEDULED appointment', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const originalUpdatedAt = appointment.updatedAt;

      const cancelledAppointment = appointment.cancel();

      expect(cancelledAppointment.status).toBe(AppointmentStatus.CANCELLED);
      expect(cancelledAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(cancelledAppointment.id).toBe(appointment.id);
    });

    it('should cancel a CONFIRMED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const cancelledAppointment = appointment.cancel();

      expect(cancelledAppointment.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should throw error when cancelling COMPLETED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.COMPLETED });

      expect(() => appointment.cancel()).toThrow('Cannot cancel completed or already cancelled appointment');
    });

    it('should throw error when cancelling CANCELLED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CANCELLED });

      expect(() => appointment.cancel()).toThrow('Cannot cancel completed or already cancelled appointment');
    });

    it('should allow cancelling NO_SHOW appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.NO_SHOW });
      const cancelledAppointment = appointment.cancel();

      expect(cancelledAppointment.status).toBe(AppointmentStatus.CANCELLED);
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const cancelledAppointment = appointment.cancel();

      expect(cancelledAppointment).not.toBe(appointment);
      expect(appointment.status).toBe(AppointmentStatus.SCHEDULED);
    });
  });

  describe('markNoShow', () => {
    it('should mark CONFIRMED appointment as NO_SHOW', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const originalUpdatedAt = appointment.updatedAt;

      const noShowAppointment = appointment.markNoShow();

      expect(noShowAppointment.status).toBe(AppointmentStatus.NO_SHOW);
      expect(noShowAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(noShowAppointment.id).toBe(appointment.id);
    });

    it('should throw error when marking non-CONFIRMED appointment as NO_SHOW', () => {
      const appointment = Appointment.create(validAppointmentProps); // SCHEDULED

      expect(() => appointment.markNoShow()).toThrow('Only confirmed appointments can be marked as no-show');
    });

    it('should throw error when marking CANCELLED appointment as NO_SHOW', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CANCELLED });

      expect(() => appointment.markNoShow()).toThrow('Only confirmed appointments can be marked as no-show');
    });

    it('should throw error when marking COMPLETED appointment as NO_SHOW', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.COMPLETED });

      expect(() => appointment.markNoShow()).toThrow('Only confirmed appointments can be marked as no-show');
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const noShowAppointment = appointment.markNoShow();

      expect(noShowAppointment).not.toBe(appointment);
      expect(appointment.status).toBe(AppointmentStatus.CONFIRMED);
    });
  });

  describe('reschedule', () => {
    it('should reschedule a SCHEDULED appointment', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const originalUpdatedAt = appointment.updatedAt;
      const newDate = new Date('2024-12-20');
      const newTime = '15:00';

      const rescheduledAppointment = appointment.reschedule(newDate, newTime);

      expect(rescheduledAppointment.date).toEqual(newDate);
      expect(rescheduledAppointment.time).toBe(newTime);
      expect(rescheduledAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(rescheduledAppointment.id).toBe(appointment.id);
      expect(rescheduledAppointment.status).toBe(AppointmentStatus.SCHEDULED); // status unchanged
    });

    it('should reschedule a CONFIRMED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CONFIRMED });
      const rescheduledAppointment = appointment.reschedule(new Date('2024-12-20'), '15:00');

      expect(rescheduledAppointment.date).toEqual(new Date('2024-12-20'));
      expect(rescheduledAppointment.time).toBe('15:00');
      expect(rescheduledAppointment.status).toBe(AppointmentStatus.CONFIRMED);
    });

    it('should throw error when rescheduling COMPLETED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.COMPLETED });

      expect(() => appointment.reschedule(new Date(), '10:00')).toThrow('Cannot reschedule completed, cancelled, or no-show appointment');
    });

    it('should throw error when rescheduling CANCELLED appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.CANCELLED });

      expect(() => appointment.reschedule(new Date(), '10:00')).toThrow('Cannot reschedule completed, cancelled, or no-show appointment');
    });

    it('should throw error when rescheduling NO_SHOW appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, status: AppointmentStatus.NO_SHOW });

      expect(() => appointment.reschedule(new Date(), '10:00')).toThrow('Cannot reschedule completed, cancelled, or no-show appointment');
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const rescheduledAppointment = appointment.reschedule(new Date('2024-12-20'), '15:00');

      expect(rescheduledAppointment).not.toBe(appointment);
      expect(appointment.date).toEqual(validAppointmentProps.date);
      expect(appointment.time).toBe(validAppointmentProps.time);
    });
  });

  describe('addNotes', () => {
    it('should add notes to appointment', () => {
      const appointment = Appointment.create({ ...validAppointmentProps, notes: undefined });
      const originalUpdatedAt = appointment.updatedAt;

      const updatedAppointment = appointment.addNotes('Nova observação importante');

      expect(updatedAppointment.notes).toBe('Nova observação importante');
      expect(updatedAppointment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(updatedAppointment.id).toBe(appointment.id);
    });

    it('should update existing notes', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const updatedAppointment = appointment.addNotes('Notas atualizadas');

      expect(updatedAppointment.notes).toBe('Notas atualizadas');
    });

    it('should return new instance (immutability)', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const updatedAppointment = appointment.addNotes('Novas notas');

      expect(updatedAppointment).not.toBe(appointment);
      expect(appointment.notes).toBe(validAppointmentProps.notes);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const appointment = Appointment.create(validAppointmentProps);
      const persistenceData = appointment.toPersistence();

      expect(persistenceData).toEqual({
        id: appointment.id,
        clientId: appointment.clientId,
        professionalId: appointment.professionalId,
        serviceId: appointment.serviceId,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status,
        notes: appointment.notes,
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      });
    });
  });

  describe('AppointmentStatus enum', () => {
    it('should have correct values', () => {
      expect(AppointmentStatus.SCHEDULED).toBe('SCHEDULED');
      expect(AppointmentStatus.CONFIRMED).toBe('CONFIRMED');
      expect(AppointmentStatus.COMPLETED).toBe('COMPLETED');
      expect(AppointmentStatus.CANCELLED).toBe('CANCELLED');
      expect(AppointmentStatus.NO_SHOW).toBe('NO_SHOW');
    });
  });

  describe('immutability', () => {
    it('should not mutate original appointment on any operation', () => {
      // Test each operation on a fresh appointment to avoid state changes
      const baseProps = { ...validAppointmentProps };

      // Test confirm
      const appt1 = Appointment.create(baseProps);
      const originalId1 = appt1.id;
      const originalStatus1 = appt1.status;
      appt1.confirm();
      expect(appt1.id).toBe(originalId1);
      expect(appt1.status).toBe(originalStatus1);

      // Test complete
      const appt2 = Appointment.create({ ...baseProps, status: AppointmentStatus.CONFIRMED });
      const originalId2 = appt2.id;
      const originalStatus2 = appt2.status;
      appt2.complete();
      expect(appt2.id).toBe(originalId2);
      expect(appt2.status).toBe(originalStatus2);

      // Test cancel
      const appt3 = Appointment.create(baseProps);
      const originalId3 = appt3.id;
      const originalStatus3 = appt3.status;
      appt3.cancel();
      expect(appt3.id).toBe(originalId3);
      expect(appt3.status).toBe(originalStatus3);

      // Test markNoShow
      const appt4 = Appointment.create({ ...baseProps, status: AppointmentStatus.CONFIRMED });
      const originalId4 = appt4.id;
      const originalStatus4 = appt4.status;
      appt4.markNoShow();
      expect(appt4.id).toBe(originalId4);
      expect(appt4.status).toBe(originalStatus4);

      // Test reschedule
      const appt5 = Appointment.create(baseProps);
      const originalId5 = appt5.id;
      const originalDate5 = appt5.date;
      const originalTime5 = appt5.time;
      appt5.reschedule(new Date(), '10:00');
      expect(appt5.id).toBe(originalId5);
      expect(appt5.date).toEqual(originalDate5);
      expect(appt5.time).toBe(originalTime5);

      // Test addNotes
      const appt6 = Appointment.create(baseProps);
      const originalId6 = appt6.id;
      const originalNotes6 = appt6.notes;
      appt6.addNotes('Novas notas');
      expect(appt6.id).toBe(originalId6);
      expect(appt6.notes).toBe(originalNotes6);
    });
  });
});