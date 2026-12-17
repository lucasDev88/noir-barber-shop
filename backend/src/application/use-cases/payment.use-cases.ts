import { inject, injectable } from 'inversify';
import { Payment, PaymentStatus } from '@domain/entities/payment.entity';
import { PAYMENT_REPOSITORY, PaymentRepository } from '@domain/repositories/payment.repository';
import { APPOINTMENT_REPOSITORY, AppointmentRepository } from '@domain/repositories/appointment.repository';
import { AppointmentStatus } from '@domain/entities/appointment.entity';

export interface CreatePaymentDTO {
  appointmentId: string;
  userId: string; // The user making the payment (should match appointment.clientId)
  amount: number; // in cents
  provider: string;
  providerId?: string;
}

export interface ProcessPaymentDTO {
  paymentId: string;
  providerId: string;
  success: boolean;
  requesterId: string; // User or system processing the payment
}

export interface RefundPaymentDTO {
  paymentId: string;
  requesterId: string; // User requesting refund (should own payment or be admin)
  requesterRole?: string; // Optional role for admin checks
}

export interface FindPaymentsDTO {
  requesterId: string;
  requesterRole?: string;
  targetUserId?: string; // If different from requester, requires admin role
}

@injectable()
export class PaymentUseCases {
  constructor(
    @inject(PAYMENT_REPOSITORY) private readonly paymentRepository: PaymentRepository,
    @inject(APPOINTMENT_REPOSITORY) private readonly appointmentRepository: AppointmentRepository
  ) {}

  /**
   * Creates a payment for an appointment.
   * Authorization: The userId in DTO must match the appointment's clientId.
   */
  async create(dto: CreatePaymentDTO): Promise<Payment> {
    // Validate appointment exists
    const appointment = await this.appointmentRepository.findById(dto.appointmentId);
    if (!appointment) {
      throw new Error('Appointment not found');
    }

    // Authorization: Verify the user creating the payment owns the appointment
    if (appointment.clientId !== dto.userId) {
      throw new Error('Unauthorized: appointment does not belong to user');
    }

    // Check if payment already exists for this appointment
    const existingPayment = await this.paymentRepository.findByAppointmentId(dto.appointmentId);
    if (existingPayment) {
      throw new Error('Payment already exists for this appointment');
    }

    const payment = Payment.create({
      appointmentId: dto.appointmentId,
      userId: dto.userId,
      amount: dto.amount,
      status: PaymentStatus.PENDING,
      provider: dto.provider,
      providerId: dto.providerId,
    });

    return this.paymentRepository.save(payment);
  }

  /**
   * Finds a payment by ID.
   * No authorization check here - controller/route layer should verify access.
   */
  async findById(id: string): Promise<Payment | null> {
    return this.paymentRepository.findById(id);
  }

  /**
   * Finds payment by appointment ID.
   * No authorization check here - controller/route layer should verify access.
   */
  async findByAppointmentId(appointmentId: string): Promise<Payment | null> {
    return this.paymentRepository.findByAppointmentId(appointmentId);
  }

  /**
   * Finds payments by user ID.
   * Authorization: Requester can only view their own payments unless they have admin role.
   */
  async findByUserId(dto: FindPaymentsDTO): Promise<Payment[]> {
    const targetUserId = dto.targetUserId ?? dto.requesterId;

    // If requesting another user's payments, require admin role
    if (targetUserId !== dto.requesterId && dto.requesterRole !== 'ADMIN') {
      throw new Error('Unauthorized: cannot view other users\' payments');
    }

    return this.paymentRepository.findByUserId(targetUserId);
  }

  /**
   * Finds payments by status.
   * Authorization: Admin only (sensitive financial data).
   */
  async findByStatus(status: PaymentStatus, requesterRole: string): Promise<Payment[]> {
    if (requesterRole !== 'ADMIN') {
      throw new Error('Unauthorized: admin access required');
    }
    return this.paymentRepository.findByStatus(status);
  }

  /**
   * Processes a payment (success or failure).
   * Authorization: Typically called by payment provider webhook or admin.
   * For webhook: requesterId can be a system identifier.
   * For manual processing: requesterId should be admin or payment owner.
   */
  async processPayment(dto: ProcessPaymentDTO & { requesterRole?: string }): Promise<Payment> {
    const payment = await this.paymentRepository.findById(dto.paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Authorization: Allow system webhooks, admins, or payment owner
    const isSystemWebhook = dto.requesterId.startsWith('system:') || dto.requesterId.startsWith('webhook:');
    const isAdmin = dto.requesterRole === 'ADMIN';
    if (!isSystemWebhook && !isAdmin && payment.userId !== dto.requesterId) {
      throw new Error('Unauthorized: cannot process another user\'s payment');
    }

    let updatedPayment: Payment;

    if (dto.success) {
      updatedPayment = payment.markAsPaid(dto.providerId);

      // Update appointment status to CONFIRMED when payment succeeds
      const appointment = await this.appointmentRepository.findById(payment.appointmentId);
      if (appointment?.status === AppointmentStatus.SCHEDULED) {
        const confirmedAppointment = appointment.confirm();
        await this.appointmentRepository.save(confirmedAppointment);
      }
    } else {
      updatedPayment = payment.markAsFailed();
    }

    return this.paymentRepository.save(updatedPayment);
  }

  /**
   * Refunds a payment.
   * Authorization: Payment owner or admin can request refund.
   */
  async refundPayment(dto: RefundPaymentDTO): Promise<Payment> {
    const payment = await this.paymentRepository.findById(dto.paymentId);
    if (!payment) {
      throw new Error('Payment not found');
    }

    // Authorization: Verify requester owns the payment or is admin
    const isAdmin = dto.requesterRole === 'ADMIN';
    if (!isAdmin && payment.userId !== dto.requesterId) {
      throw new Error('Unauthorized: cannot refund another user\'s payment');
    }

    if (payment.status !== PaymentStatus.PAID) {
      throw new Error('Only paid payments can be refunded');
    }

    const updatedPayment = payment.refund();
    return this.paymentRepository.save(updatedPayment);
  }

  /**
   * Deletes a payment.
   * Authorization: Admin only (payments should not be deleted, only refunded).
   */
  async delete(id: string, requesterRole: string): Promise<void> {
    if (requesterRole !== 'ADMIN') {
      throw new Error('Unauthorized: admin access required');
    }

    const payment = await this.paymentRepository.findById(id);
    if (!payment) {
      throw new Error('Payment not found');
    }

    await this.paymentRepository.delete(id);
  }
}