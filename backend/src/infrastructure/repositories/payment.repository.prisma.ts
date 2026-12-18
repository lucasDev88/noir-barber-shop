import { injectable } from 'inversify';
import { Payment, PaymentStatus } from '@domain/entities/payment.entity';
import { PaymentRepository } from '@domain/repositories/payment.repository';
import { prisma } from '@infrastructure/database/prisma.client';

@injectable()
export class PrismaPaymentRepository implements PaymentRepository {
  async findById(id: string): Promise<Payment | null> {
    const payment = await prisma.payment.findUnique({ where: { id } });
    return payment ? this.toDomain(payment) : null;
  }

  async findByAppointmentId(appointmentId: string): Promise<Payment | null> {
    const payment = await prisma.payment.findUnique({ where: { appointmentId } });
    return payment ? this.toDomain(payment) : null;
  }

  async findByUserId(userId: string): Promise<Payment[]> {
    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return payments.map(p => this.toDomain(p));
  }

  async findByStatus(status: PaymentStatus): Promise<Payment[]> {
    const payments = await prisma.payment.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
    return payments.map(p => this.toDomain(p));
  }

  async save(payment: Payment): Promise<Payment> {
    const data = payment.toPersistence();
    const saved = await prisma.payment.upsert({
      where: { id: data.id },
      create: data,
      update: data,
    });
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await prisma.payment.delete({ where: { id } });
  }

  private toDomain(data: {
    id: string;
    appointmentId: string;
    userId: string;
    amount: number;
    status: string;
    provider: string;
    providerId: string | null;
    paidAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): Payment {
    // Prisma returns enum fields as strings; values match domain enum exactly
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-assignment
    const status = data.status as PaymentStatus;
    const { status: _status, ...rest } = data;
    return Payment.fromPersistence({
      ...rest,
      status,
    });
  }
}