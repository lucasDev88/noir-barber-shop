import { Container } from 'inversify';
import { PrismaUserRepository } from '../repositories/user.repository.prisma';
import { PrismaServiceRepository } from '../repositories/service.repository.prisma';
import { PrismaProfessionalRepository } from '../repositories/professional.repository.prisma';
import { PrismaAppointmentRepository } from '../repositories/appointment.repository.prisma';
import { PrismaPaymentRepository } from '../repositories/payment.repository.prisma';
import {
  USER_REPOSITORY,
  SERVICE_REPOSITORY,
  PROFESSIONAL_REPOSITORY,
  APPOINTMENT_REPOSITORY,
  PAYMENT_REPOSITORY,
} from '@domain/repositories';

const container = new Container();

// Repositories
container.bind(USER_REPOSITORY).to(PrismaUserRepository).inSingletonScope();
container.bind(SERVICE_REPOSITORY).to(PrismaServiceRepository).inSingletonScope();
container.bind(PROFESSIONAL_REPOSITORY).to(PrismaProfessionalRepository).inSingletonScope();
container.bind(APPOINTMENT_REPOSITORY).to(PrismaAppointmentRepository).inSingletonScope();
container.bind(PAYMENT_REPOSITORY).to(PrismaPaymentRepository).inSingletonScope();

export { container };