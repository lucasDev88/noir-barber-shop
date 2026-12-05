import { injectable } from 'inversify';
import { Payment, PaymentStatus } from '@domain/entities/payment.entity';
import { PaymentRepository, PAYMENT_REPOSITORY } from '@domain/repositories/payment.repository';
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
    return payments.map(this.toDomain);
  }

  async findByStatus(status: PaymentStatus): Promise<Payment[]> {
    const payments = await prisma.payment.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
    return payments.map(this.toDomain);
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

  private toDomain(data: any): Payment {
    return Payment.fromPersistence({
      id: data.id,
      appointmentId: data.appointmentId,
      userId: data.userId,
      amount: data.amount,
      status: data.status as PaymentStatus,
      provider: data.provider,
      providerId: data.providerId,
      paidAt: data.paidAt,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}