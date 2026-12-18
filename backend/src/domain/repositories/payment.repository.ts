import type { Payment } from '../entities/payment.entity';
import type { PaymentStatus } from '../entities/payment.entity';

export interface PaymentRepository {
  findById(id: string): Promise<Payment | null>;
  findByAppointmentId(appointmentId: string): Promise<Payment | null>;
  findByUserId(userId: string): Promise<Payment[]>;
  findByStatus(status: PaymentStatus): Promise<Payment[]>;
  save(payment: Payment): Promise<Payment>;
  delete(id: string): Promise<void>;
}

export const PAYMENT_REPOSITORY = Symbol('PaymentRepository');