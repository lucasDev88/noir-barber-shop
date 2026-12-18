import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Payment, PaymentStatus } from '@domain/entities/payment.entity';
import { Appointment, AppointmentStatus } from '@domain/entities/appointment.entity';
import { PaymentUseCases, CreatePaymentDTO, ProcessPaymentDTO, RefundPaymentDTO, FindPaymentsDTO } from '@application/use-cases/payment.use-cases';
import { PaymentRepository } from '@domain/repositories/payment.repository';
import { AppointmentRepository } from '@domain/repositories/appointment.repository';

// Mock Repositories
const createMockPaymentRepository = () => ({
  findById: vi.fn(),
  findByAppointmentId: vi.fn(),
  findByUserId: vi.fn(),
  findByStatus: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
});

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

describe('PaymentUseCases', () => {
  let paymentUseCases: PaymentUseCases;
  let mockPaymentRepository: ReturnType<typeof createMockPaymentRepository>;
  let mockAppointmentRepository: ReturnType<typeof createMockAppointmentRepository>;

  const appointmentId = 'appt-123';
  const userId = 'user-123';
  const otherUserId = 'user-456';
  const paymentId = 'payment-123';
  const amount = 5000; // 50.00 in cents

  beforeEach(() => {
    mockPaymentRepository = createMockPaymentRepository();
    mockAppointmentRepository = createMockAppointmentRepository();

    paymentUseCases = new PaymentUseCases(
      mockPaymentRepository as unknown as PaymentRepository,
      mockAppointmentRepository as unknown as AppointmentRepository
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    const validCreateDTO: CreatePaymentDTO = {
      appointmentId,
      userId,
      amount,
      provider: 'stripe',
      providerId: 'pi_123456',
    };

    it('should create payment successfully when user owns appointment', async () => {
      const mockAppointment = Appointment.create({
        id: appointmentId,
        clientId: userId, // Matches userId in DTO
        professionalId: 'prof-123',
        serviceId: 'service-123',
        date: new Date('2024-12-15'),
        time: '10:00',
        status: AppointmentStatus.SCHEDULED,
      });
      const mockPayment = Payment.create({
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
        providerId: 'pi_123456',
      });

      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);
      mockPaymentRepository.findByAppointmentId.mockResolvedValue(null);
      mockPaymentRepository.save.mockResolvedValue(mockPayment);

      const result = await paymentUseCases.create(validCreateDTO);

      expect(result).toBeInstanceOf(Payment);
      expect(result.appointmentId).toBe(appointmentId);
      expect(result.userId).toBe(userId);
      expect(result.amount).toBe(amount);
      expect(result.status).toBe(PaymentStatus.PENDING);
      expect(result.provider).toBe('stripe');
      expect(result.providerId).toBe('pi_123456');
      expect(mockAppointmentRepository.findById).toHaveBeenCalledWith(appointmentId);
      expect(mockPaymentRepository.findByAppointmentId).toHaveBeenCalledWith(appointmentId);
      expect(mockPaymentRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should throw error when appointment not found', async () => {
      mockAppointmentRepository.findById.mockResolvedValue(null);

      await expect(paymentUseCases.create(validCreateDTO)).rejects.toThrow('Appointment not found');
      expect(mockPaymentRepository.findByAppointmentId).not.toHaveBeenCalled();
    });

    it('should throw error when payment already exists for appointment', async () => {
      const mockAppointment = Appointment.create({
        id: appointmentId,
        clientId: userId,
        professionalId: 'prof-123',
        serviceId: 'service-123',
        date: new Date('2024-12-15'),
        time: '10:00',
        status: AppointmentStatus.SCHEDULED,
      });
      const existingPayment = Payment.create({
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
      });

      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);
      mockPaymentRepository.findByAppointmentId.mockResolvedValue(existingPayment);

      await expect(paymentUseCases.create(validCreateDTO)).rejects.toThrow('Payment already exists for this appointment');
      expect(mockPaymentRepository.save).not.toHaveBeenCalled();
    });

    it('should throw error when user does not own appointment (IDOR protection)', async () => {
      const mockAppointment = Appointment.create({
        id: appointmentId,
        clientId: otherUserId, // Different user!
        professionalId: 'prof-123',
        serviceId: 'service-123',
        date: new Date('2024-12-15'),
        time: '10:00',
        status: AppointmentStatus.SCHEDULED,
      });

      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);

      await expect(paymentUseCases.create(validCreateDTO)).rejects.toThrow('Unauthorized: appointment does not belong to user');
      expect(mockPaymentRepository.findByAppointmentId).not.toHaveBeenCalled();
      expect(mockPaymentRepository.save).not.toHaveBeenCalled();
    });

    it('should create payment without providerId', async () => {
      const mockAppointment = Appointment.create({
        id: appointmentId,
        clientId: userId,
        professionalId: 'prof-123',
        serviceId: 'service-123',
        date: new Date('2024-12-15'),
        time: '10:00',
        status: AppointmentStatus.SCHEDULED,
      });
      const mockPayment = Payment.create({
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'mercado_pago',
        providerId: undefined,
      });

      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);
      mockPaymentRepository.findByAppointmentId.mockResolvedValue(null);
      mockPaymentRepository.save.mockResolvedValue(mockPayment);

      const dtoWithoutProviderId = { ...validCreateDTO, provider: 'mercado_pago', providerId: undefined };
      const result = await paymentUseCases.create(dtoWithoutProviderId);

      expect(result.provider).toBe('mercado_pago');
      expect(result.providerId).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should return payment when found', async () => {
      const mockPayment = Payment.create({
        id: paymentId,
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);

      const result = await paymentUseCases.findById(paymentId);

      expect(result).toBe(mockPayment);
      expect(mockPaymentRepository.findById).toHaveBeenCalledWith(paymentId);
    });

    it('should return null when not found', async () => {
      mockPaymentRepository.findById.mockResolvedValue(null);

      const result = await paymentUseCases.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByAppointmentId', () => {
    it('should return payment for appointment', async () => {
      const mockPayment = Payment.create({
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PAID,
        provider: 'stripe',
      });

      mockPaymentRepository.findByAppointmentId.mockResolvedValue(mockPayment);

      const result = await paymentUseCases.findByAppointmentId(appointmentId);

      expect(result).toBe(mockPayment);
      expect(mockPaymentRepository.findByAppointmentId).toHaveBeenCalledWith(appointmentId);
    });

    it('should return null when no payment for appointment', async () => {
      mockPaymentRepository.findByAppointmentId.mockResolvedValue(null);

      const result = await paymentUseCases.findByAppointmentId(appointmentId);

      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return payments for own user', async () => {
      const mockPayments = [
        Payment.create({ appointmentId: 'appt-1', userId, amount: 3000, status: PaymentStatus.PAID, provider: 'stripe' }),
        Payment.create({ appointmentId: 'appt-2', userId, amount: 5000, status: PaymentStatus.PENDING, provider: 'mercado_pago' }),
      ];

      mockPaymentRepository.findByUserId.mockResolvedValue(mockPayments);

      const dto: FindPaymentsDTO = { requesterId: userId };
      const result = await paymentUseCases.findByUserId(dto);

      expect(result).toEqual(mockPayments);
      expect(mockPaymentRepository.findByUserId).toHaveBeenCalledWith(userId);
    });

    it('should return payments for target user when requester is admin', async () => {
      const mockPayments = [
        Payment.create({ appointmentId: 'appt-1', userId: otherUserId, amount: 3000, status: PaymentStatus.PAID, provider: 'stripe' }),
      ];

      mockPaymentRepository.findByUserId.mockResolvedValue(mockPayments);

      const dto: FindPaymentsDTO = { requesterId: 'admin-123', requesterRole: 'ADMIN', targetUserId: otherUserId };
      const result = await paymentUseCases.findByUserId(dto);

      expect(result).toEqual(mockPayments);
      expect(mockPaymentRepository.findByUserId).toHaveBeenCalledWith(otherUserId);
    });

    it('should throw error when non-admin tries to view other user payments', async () => {
      const dto: FindPaymentsDTO = { requesterId: userId, targetUserId: otherUserId };

      await expect(paymentUseCases.findByUserId(dto)).rejects.toThrow('Unauthorized: cannot view other users\' payments');
      expect(mockPaymentRepository.findByUserId).not.toHaveBeenCalled();
    });

    it('should default to requesterId when targetUserId not provided', async () => {
      const mockPayments = [
        Payment.create({ appointmentId: 'appt-1', userId, amount: 3000, status: PaymentStatus.PAID, provider: 'stripe' }),
      ];

      mockPaymentRepository.findByUserId.mockResolvedValue(mockPayments);

      const dto: FindPaymentsDTO = { requesterId: userId };
      const result = await paymentUseCases.findByUserId(dto);

      expect(result).toEqual(mockPayments);
      expect(mockPaymentRepository.findByUserId).toHaveBeenCalledWith(userId);
    });
  });

  describe('findByStatus', () => {
    it('should return payments with given status for admin', async () => {
      const mockPayments = [
        Payment.create({ appointmentId: 'appt-1', userId, amount: 3000, status: PaymentStatus.PENDING, provider: 'stripe' }),
        Payment.create({ appointmentId: 'appt-2', userId: otherUserId, amount: 5000, status: PaymentStatus.PENDING, provider: 'mercado_pago' }),
      ];

      mockPaymentRepository.findByStatus.mockResolvedValue(mockPayments);

      const result = await paymentUseCases.findByStatus(PaymentStatus.PENDING, 'ADMIN');

      expect(result).toEqual(mockPayments);
      expect(mockPaymentRepository.findByStatus).toHaveBeenCalledWith(PaymentStatus.PENDING);
    });

    it('should throw error for non-admin', async () => {
      await expect(paymentUseCases.findByStatus(PaymentStatus.PENDING, 'CLIENT')).rejects.toThrow('Unauthorized: admin access required');
      expect(mockPaymentRepository.findByStatus).not.toHaveBeenCalled();
    });
  });

  describe('processPayment', () => {
    const mockPayment = Payment.create({
      id: paymentId,
      appointmentId,
      userId,
      amount,
      status: PaymentStatus.PENDING,
      provider: 'stripe',
    });

    const mockAppointment = Appointment.create({
      id: appointmentId,
      clientId: userId,
      professionalId: 'prof-123',
      serviceId: 'service-123',
      date: new Date('2024-12-15'),
      time: '10:00',
      status: AppointmentStatus.SCHEDULED,
    });

    it('should mark payment as paid and confirm appointment on success (system webhook)', async () => {
      const processDTO: ProcessPaymentDTO = {
        paymentId,
        providerId: 'ch_123456',
        success: true,
        requesterId: 'system:stripe-webhook',
      };

      const paidPayment = mockPayment.markAsPaid('ch_123456');
      const confirmedAppointment = mockAppointment.confirm();

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);
      mockPaymentRepository.save.mockResolvedValue(paidPayment);
      mockAppointmentRepository.save.mockResolvedValue(confirmedAppointment);

      const result = await paymentUseCases.processPayment(processDTO);

      expect(result.status).toBe(PaymentStatus.PAID);
      expect(result.providerId).toBe('ch_123456');
      expect(result.paidAt).toBeDefined();
      expect(mockPaymentRepository.findById).toHaveBeenCalledWith(paymentId);
      expect(mockAppointmentRepository.findById).toHaveBeenCalledWith(appointmentId);
      expect(mockPaymentRepository.save).toHaveBeenCalledTimes(1);
      expect(mockAppointmentRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should mark payment as paid and confirm appointment on success (admin)', async () => {
      const processDTO: ProcessPaymentDTO & { requesterRole?: string } = {
        paymentId,
        providerId: 'ch_123456',
        success: true,
        requesterId: 'admin-123',
        requesterRole: 'ADMIN',
      };

      const paidPayment = mockPayment.markAsPaid('ch_123456');
      const confirmedAppointment = mockAppointment.confirm();

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockAppointmentRepository.findById.mockResolvedValue(mockAppointment);
      mockPaymentRepository.save.mockResolvedValue(paidPayment);
      mockAppointmentRepository.save.mockResolvedValue(confirmedAppointment);

      const result = await paymentUseCases.processPayment(processDTO);

      expect(result.status).toBe(PaymentStatus.PAID);
    });

    it('should throw error when non-owner non-system tries to process payment', async () => {
      const processDTO: ProcessPaymentDTO = {
        paymentId,
        providerId: 'ch_123456',
        success: true,
        requesterId: otherUserId, // Different user!
      };

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);

      await expect(paymentUseCases.processPayment(processDTO)).rejects.toThrow('Unauthorized: cannot process another user\'s payment');
      expect(mockPaymentRepository.save).not.toHaveBeenCalled();
    });

    it('should mark payment as failed on failure (system webhook)', async () => {
      const processDTO: ProcessPaymentDTO = {
        paymentId,
        providerId: 'ch_123456',
        success: false,
        requesterId: 'system:stripe-webhook',
      };

      const failedPayment = mockPayment.markAsFailed();

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.save.mockResolvedValue(failedPayment);

      const result = await paymentUseCases.processPayment(processDTO);

      expect(result.status).toBe(PaymentStatus.FAILED);
      expect(mockAppointmentRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw error when payment not found', async () => {
      mockPaymentRepository.findById.mockResolvedValue(null);

      await expect(paymentUseCases.processPayment({ paymentId: 'non-existent', providerId: 'ch_123', success: true, requesterId: 'system:webhook' }))
        .rejects.toThrow('Payment not found');
    });

    it('should not confirm appointment if already confirmed', async () => {
      const confirmedAppointment = mockAppointment.confirm();
      const processDTO: ProcessPaymentDTO = {
        paymentId,
        providerId: 'ch_123456',
        success: true,
        requesterId: 'system:webhook',
      };

      const paidPayment = mockPayment.markAsPaid('ch_123456');

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockAppointmentRepository.findById.mockResolvedValue(confirmedAppointment);
      mockPaymentRepository.save.mockResolvedValue(paidPayment);

      const result = await paymentUseCases.processPayment(processDTO);

      expect(result.status).toBe(PaymentStatus.PAID);
      expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
    });

    it('should not confirm appointment if status is not SCHEDULED', async () => {
      const confirmedAppointment = mockAppointment.confirm();
      const completedAppointment = confirmedAppointment.complete();
      const processDTO: ProcessPaymentDTO = {
        paymentId,
        providerId: 'ch_123456',
        success: true,
        requesterId: 'system:webhook',
      };

      const paidPayment = mockPayment.markAsPaid('ch_123456');

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockAppointmentRepository.findById.mockResolvedValue(completedAppointment);
      mockPaymentRepository.save.mockResolvedValue(paidPayment);

      const result = await paymentUseCases.processPayment(processDTO);

      expect(result.status).toBe(PaymentStatus.PAID);
      expect(mockAppointmentRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('refundPayment', () => {
    const paidPayment = Payment.create({
      id: paymentId,
      appointmentId,
      userId,
      amount,
      status: PaymentStatus.PAID,
      provider: 'stripe',
      providerId: 'ch_123456',
      paidAt: new Date(),
    });

    it('should refund payment successfully when owner requests', async () => {
      const refundDTO: RefundPaymentDTO = {
        paymentId,
        requesterId: userId,
      };

      const refundedPayment = paidPayment.refund();

      mockPaymentRepository.findById.mockResolvedValue(paidPayment);
      mockPaymentRepository.save.mockResolvedValue(refundedPayment);

      const result = await paymentUseCases.refundPayment(refundDTO);

      expect(result.status).toBe(PaymentStatus.REFUNDED);
      expect(result.updatedAt).toBeDefined();
      expect(mockPaymentRepository.findById).toHaveBeenCalledWith(paymentId);
      expect(mockPaymentRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should refund payment successfully when admin requests', async () => {
      const refundDTO: RefundPaymentDTO = {
        paymentId,
        requesterId: 'admin-123',
        requesterRole: 'ADMIN',
      };

      const refundedPayment = paidPayment.refund();

      mockPaymentRepository.findById.mockResolvedValue(paidPayment);
      mockPaymentRepository.save.mockResolvedValue(refundedPayment);

      const result = await paymentUseCases.refundPayment(refundDTO);

      expect(result.status).toBe(PaymentStatus.REFUNDED);
    });

    it('should throw error when non-owner non-admin tries to refund', async () => {
      const refundDTO: RefundPaymentDTO = {
        paymentId,
        requesterId: otherUserId,
      };

      mockPaymentRepository.findById.mockResolvedValue(paidPayment);

      await expect(paymentUseCases.refundPayment(refundDTO)).rejects.toThrow('Unauthorized: cannot refund another user\'s payment');
      expect(mockPaymentRepository.save).not.toHaveBeenCalled();
    });

    it('should throw error when payment not found', async () => {
      mockPaymentRepository.findById.mockResolvedValue(null);

      await expect(paymentUseCases.refundPayment({ paymentId: 'non-existent', requesterId: userId })).rejects.toThrow('Payment not found');
    });

    it('should throw error when payment not in PAID status', async () => {
      const pendingPayment = Payment.create({
        id: paymentId,
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
      });

      mockPaymentRepository.findById.mockResolvedValue(pendingPayment);

      await expect(paymentUseCases.refundPayment({ paymentId, requesterId: userId })).rejects.toThrow('Only paid payments can be refunded');
      expect(mockPaymentRepository.save).not.toHaveBeenCalled();
    });

    it('should throw error when payment already refunded', async () => {
      const alreadyRefunded = paidPayment.refund();

      mockPaymentRepository.findById.mockResolvedValue(alreadyRefunded);

      await expect(paymentUseCases.refundPayment({ paymentId, requesterId: userId })).rejects.toThrow('Only paid payments can be refunded');
    });

    it('should throw error when payment failed', async () => {
      const failedPayment = Payment.create({
        id: paymentId,
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.FAILED,
        provider: 'stripe',
      });

      mockPaymentRepository.findById.mockResolvedValue(failedPayment);

      await expect(paymentUseCases.refundPayment({ paymentId, requesterId: userId })).rejects.toThrow('Only paid payments can be refunded');
    });
  });

  describe('delete', () => {
    it('should delete payment successfully when admin', async () => {
      const mockPayment = Payment.create({
        id: paymentId,
        appointmentId,
        userId,
        amount,
        status: PaymentStatus.PENDING,
        provider: 'stripe',
      });

      mockPaymentRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentRepository.delete.mockResolvedValue(undefined);

      await paymentUseCases.delete(paymentId, 'ADMIN');

      expect(mockPaymentRepository.findById).toHaveBeenCalledWith(paymentId);
      expect(mockPaymentRepository.delete).toHaveBeenCalledWith(paymentId);
    });

    it('should throw error when non-admin tries to delete', async () => {
      await expect(paymentUseCases.delete(paymentId, 'CLIENT')).rejects.toThrow('Unauthorized: admin access required');
      expect(mockPaymentRepository.findById).not.toHaveBeenCalled();
      expect(mockPaymentRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw error when payment not found', async () => {
      mockPaymentRepository.findById.mockResolvedValue(null);

      await expect(paymentUseCases.delete('non-existent', 'ADMIN')).rejects.toThrow('Payment not found');
      expect(mockPaymentRepository.delete).not.toHaveBeenCalled();
    });
  });
});