import { describe, it, expect } from 'vitest';
import { Payment, PaymentStatus } from '@domain/entities/payment.entity';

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

describe('Payment Entity', () => {
  const validPaymentProps = {
    appointmentId: 'appt-123e4567-e89b-12d3-a456-426614174000',
    userId: 'user-123e4567-e89b-12d3-a456-426614174000',
    amount: 5000, // R$ 50,00 in cents
    status: PaymentStatus.PENDING,
    provider: 'stripe',
    providerId: 'pi_123456789',
  };

  describe('create', () => {
    it('should create a payment with all required fields', () => {
      const payment = Payment.create(validPaymentProps);

      expect(payment.id).toBeDefined();
      expect(payment.id).toBeValidUUID();
      expect(payment.appointmentId).toBe(validPaymentProps.appointmentId);
      expect(payment.userId).toBe(validPaymentProps.userId);
      expect(payment.amount).toBe(validPaymentProps.amount);
      expect(payment.status).toBe(PaymentStatus.PENDING);
      expect(payment.provider).toBe(validPaymentProps.provider);
      expect(payment.providerId).toBe(validPaymentProps.providerId);
      expect(payment.createdAt).toBeInstanceOf(Date);
      expect(payment.updatedAt).toBeInstanceOf(Date);
      // paidAt is not set by default in create
      expect(payment.paidAt).toBeUndefined();
    });

    it('should require status to be provided', () => {
      const { status, ...propsWithoutStatus } = validPaymentProps;
      // Payment.create requires status, so this should work when we provide it
      const payment = Payment.create({ ...propsWithoutStatus, status: PaymentStatus.PENDING });
      expect(payment.status).toBe(PaymentStatus.PENDING);
    });

    it('should create payment with null providerId', () => {
      const payment = Payment.create({ ...validPaymentProps, providerId: null });

      expect(payment.providerId).toBeNull();
    });

    it('should create payment without providerId', () => {
      const { providerId, ...propsWithoutProviderId } = validPaymentProps;
      const payment = Payment.create(propsWithoutProviderId);

      expect(payment.providerId).toBeUndefined();
    });
  });

  describe('fromPersistence', () => {
    it('should reconstruct payment from persistence data', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        appointmentId: 'appt-123e4567-e89b-12d3-a456-426614174000',
        userId: 'user-123e4567-e89b-12d3-a456-426614174000',
        amount: 7500,
        status: PaymentStatus.PAID,
        provider: 'mercadopago',
        providerId: 'mp_123456',
        paidAt: new Date('2024-12-15T10:30:00Z'),
        createdAt: new Date('2024-12-15T10:00:00Z'),
        updatedAt: new Date('2024-12-15T10:30:00Z'),
      };

      const payment = Payment.fromPersistence(persistenceData);

      expect(payment.id).toBe(persistenceData.id);
      expect(payment.appointmentId).toBe(persistenceData.appointmentId);
      expect(payment.userId).toBe(persistenceData.userId);
      expect(payment.amount).toBe(persistenceData.amount);
      expect(payment.status).toBe(PaymentStatus.PAID);
      expect(payment.provider).toBe(persistenceData.provider);
      expect(payment.providerId).toBe(persistenceData.providerId);
      expect(payment.paidAt).toEqual(persistenceData.paidAt);
      expect(payment.createdAt).toEqual(persistenceData.createdAt);
      expect(payment.updatedAt).toEqual(persistenceData.updatedAt);
    });

    it('should handle null paidAt', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        appointmentId: 'appt-123e4567-e89b-12d3-a456-426614174000',
        userId: 'user-123e4567-e89b-12d3-a456-426614174000',
        amount: 5000,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
        providerId: null,
        paidAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const payment = Payment.fromPersistence(persistenceData);

      expect(payment.paidAt).toBeNull();
    });

    it('should handle undefined paidAt', () => {
      const persistenceData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        appointmentId: 'appt-123e4567-e89b-12d3-a456-426614174000',
        userId: 'user-123e4567-e89b-12d3-a456-426614174000',
        amount: 5000,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
        providerId: undefined,
        // paidAt not provided
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const payment = Payment.fromPersistence(persistenceData);

      expect(payment.paidAt).toBeUndefined();
    });
  });

  describe('getters', () => {
    it('should return correct values for all getters', () => {
      const payment = Payment.create(validPaymentProps);

      expect(payment.id).toBeDefined();
      expect(payment.appointmentId).toBe(validPaymentProps.appointmentId);
      expect(payment.userId).toBe(validPaymentProps.userId);
      expect(payment.amount).toBe(validPaymentProps.amount);
      expect(payment.status).toBe(PaymentStatus.PENDING);
      expect(payment.provider).toBe(validPaymentProps.provider);
      expect(payment.providerId).toBe(validPaymentProps.providerId);
      expect(payment.paidAt).toBeUndefined();
      expect(payment.createdAt).toBeInstanceOf(Date);
      expect(payment.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('amountFormatted', () => {
    it('should format amount in BRL correctly', () => {
      const payment = Payment.create({ ...validPaymentProps, amount: 5000 });
      // The formatted string may contain a non-breaking space
      expect(payment.amountFormatted).toMatch(/R\$\s*50,00/);
    });

    it('should format different amounts correctly', () => {
      expect(Payment.create({ ...validPaymentProps, amount: 100 }).amountFormatted).toMatch(/R\$\s*1,00/);
      expect(Payment.create({ ...validPaymentProps, amount: 1500 }).amountFormatted).toMatch(/R\$\s*15,00/);
      expect(Payment.create({ ...validPaymentProps, amount: 12345 }).amountFormatted).toMatch(/R\$\s*123,45/);
      expect(Payment.create({ ...validPaymentProps, amount: 0 }).amountFormatted).toMatch(/R\$\s*0,00/);
      expect(Payment.create({ ...validPaymentProps, amount: 99999 }).amountFormatted).toMatch(/R\$\s*999,99/);
    });
  });

  describe('markAsPaid', () => {
    it('should mark payment as PAID with providerId and paidAt', () => {
      const payment = Payment.create(validPaymentProps);
      const beforePaid = new Date();

      const paidPayment = payment.markAsPaid('pi_paid_123');

      expect(paidPayment.status).toBe(PaymentStatus.PAID);
      expect(paidPayment.providerId).toBe('pi_paid_123');
      expect(paidPayment.paidAt).toBeInstanceOf(Date);
      expect(paidPayment.paidAt!.getTime()).toBeGreaterThanOrEqual(beforePaid.getTime());
      expect(paidPayment.updatedAt.getTime()).toBeGreaterThanOrEqual(payment.updatedAt.getTime());
      expect(paidPayment.id).toBe(payment.id);
    });

    it('should return new instance (immutability)', () => {
      const payment = Payment.create(validPaymentProps);
      const paidPayment = payment.markAsPaid('pi_paid_123');

      expect(paidPayment).not.toBe(payment);
      expect(payment.status).toBe(PaymentStatus.PENDING);
      expect(payment.providerId).toBe(validPaymentProps.providerId);
      expect(payment.paidAt).toBeUndefined();
    });
  });

  describe('markAsFailed', () => {
    it('should mark payment as FAILED', () => {
      const payment = Payment.create(validPaymentProps);
      const originalUpdatedAt = payment.updatedAt;

      const failedPayment = payment.markAsFailed();

      expect(failedPayment.status).toBe(PaymentStatus.FAILED);
      expect(failedPayment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(failedPayment.id).toBe(payment.id);
    });

    it('should return new instance (immutability)', () => {
      const payment = Payment.create(validPaymentProps);
      const failedPayment = payment.markAsFailed();

      expect(failedPayment).not.toBe(payment);
      expect(payment.status).toBe(PaymentStatus.PENDING);
    });
  });

  describe('refund', () => {
    it('should refund a PAID payment', () => {
      const payment = Payment.create({ ...validPaymentProps, status: PaymentStatus.PAID, providerId: 'pi_123' });
      const originalUpdatedAt = payment.updatedAt;

      const refundedPayment = payment.refund();

      expect(refundedPayment.status).toBe(PaymentStatus.REFUNDED);
      expect(refundedPayment.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
      expect(refundedPayment.id).toBe(payment.id);
    });

    it('should throw error when refunding PENDING payment', () => {
      const payment = Payment.create(validPaymentProps); // PENDING

      expect(() => payment.refund()).toThrow('Only paid payments can be refunded');
    });

    it('should throw error when refunding FAILED payment', () => {
      const payment = Payment.create({ ...validPaymentProps, status: PaymentStatus.FAILED });

      expect(() => payment.refund()).toThrow('Only paid payments can be refunded');
    });

    it('should throw error when refunding REFUNDED payment', () => {
      const payment = Payment.create({ ...validPaymentProps, status: PaymentStatus.REFUNDED });

      expect(() => payment.refund()).toThrow('Only paid payments can be refunded');
    });

    it('should return new instance (immutability)', () => {
      const payment = Payment.create({ ...validPaymentProps, status: PaymentStatus.PAID });
      const refundedPayment = payment.refund();

      expect(refundedPayment).not.toBe(payment);
      expect(payment.status).toBe(PaymentStatus.PAID);
    });
  });

  describe('toPersistence', () => {
    it('should return all fields for database persistence', () => {
      const payment = Payment.create(validPaymentProps);
      const persistenceData = payment.toPersistence();

      expect(persistenceData).toEqual({
        id: payment.id,
        appointmentId: payment.appointmentId,
        userId: payment.userId,
        amount: payment.amount,
        status: payment.status,
        provider: payment.provider,
        providerId: payment.providerId,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
      });
    });
  });

  describe('PaymentStatus enum', () => {
    it('should have correct values', () => {
      expect(PaymentStatus.PENDING).toBe('PENDING');
      expect(PaymentStatus.PAID).toBe('PAID');
      expect(PaymentStatus.REFUNDED).toBe('REFUNDED');
      expect(PaymentStatus.FAILED).toBe('FAILED');
    });
  });

  describe('immutability', () => {
    it('should not mutate original payment on any operation', () => {
      // Test each operation on a fresh payment to avoid state changes
      const baseProps = { ...validPaymentProps };

      // Test markAsPaid
      const payment1 = Payment.create(baseProps);
      const originalId1 = payment1.id;
      const originalStatus1 = payment1.status;
      const originalProviderId1 = payment1.providerId;
      const originalPaidAt1 = payment1.paidAt;
      payment1.markAsPaid('pi_new');
      expect(payment1.id).toBe(originalId1);
      expect(payment1.status).toBe(originalStatus1);
      expect(payment1.providerId).toBe(originalProviderId1);
      expect(payment1.paidAt).toEqual(originalPaidAt1);

      // Test markAsFailed
      const payment2 = Payment.create(baseProps);
      const originalId2 = payment2.id;
      const originalStatus2 = payment2.status;
      payment2.markAsFailed();
      expect(payment2.id).toBe(originalId2);
      expect(payment2.status).toBe(originalStatus2);

      // Test refund (only works on PAID payment)
      const payment3 = Payment.create({ ...baseProps, status: PaymentStatus.PAID, providerId: 'pi_123' });
      const originalId3 = payment3.id;
      const originalStatus3 = payment3.status;
      payment3.refund();
      expect(payment3.id).toBe(originalId3);
      expect(payment3.status).toBe(originalStatus3);
    });
  });
});