import { injectable } from 'inversify';
import { Professional } from '@domain/entities/professional.entity';
import { Availability } from '@domain/entities/availability.entity';
import { ProfessionalRepository } from '@domain/repositories/professional.repository';
import { prisma } from '@infrastructure/database/prisma.client';

@injectable()
export class PrismaProfessionalRepository implements ProfessionalRepository {
  async findById(id: string): Promise<Professional | null> {
    const prof = await prisma.professional.findUnique({
      where: { id },
      include: { specialties: true, services: { include: { service: true } }, availabilities: true },
    });
    return prof ? this.toDomain(prof) : null;
  }

  async findByUserId(userId: string): Promise<Professional | null> {
    const prof = await prisma.professional.findUnique({
      where: { userId },
      include: { specialties: true, services: { include: { service: true } }, availabilities: true },
    });
    return prof ? this.toDomain(prof) : null;
  }

  async findAll(): Promise<Professional[]> {
    const professionals = await prisma.professional.findMany({
      include: { specialties: true, services: { include: { service: true } }, availabilities: true },
      orderBy: { createdAt: 'desc' },
    });
    return professionals.map(p => this.toDomain(p));
  }

  async findWithServices(): Promise<Professional[]> {
    const professionals = await prisma.professional.findMany({
      include: { specialties: true, services: { include: { service: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return professionals.map(p => this.toDomain(p));
  }

  async findWithAvailabilities(): Promise<Professional[]> {
    const professionals = await prisma.professional.findMany({
      include: { availabilities: true },
      orderBy: { createdAt: 'desc' },
    });
    return professionals.map(p => this.toDomain(p));
  }

  async save(professional: Professional): Promise<Professional> {
    const data = professional.toPersistence();
    const { availabilities: _availabilities, ...professionalData } = data;
    const saved = await prisma.professional.upsert({
      where: { id: data.id },
      create: {
        ...professionalData,
        specialties: { create: [] },
        services: { create: [] },
        availabilities: { create: [] },
      },
      update: professionalData,
    });
    return this.toDomain(saved);
  }

  async saveAvailability(availability: Availability): Promise<Availability> {
    const data = availability.toPersistence();
    const saved = await prisma.availability.upsert({
      where: { id: data.id },
      create: data,
      update: data,
    });
    return this.toAvailabilityDomain(saved);
  }

  async findAvailabilitiesByProfessional(professionalId: string): Promise<Availability[]> {
    const availabilities = await prisma.availability.findMany({
      where: { professionalId, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    return availabilities.map(a => this.toAvailabilityDomain(a));
  }

  async delete(id: string): Promise<void> {
    await prisma.professional.delete({ where: { id } });
  }

  async deleteAvailability(id: string): Promise<void> {
    await prisma.availability.delete({ where: { id } });
  }

  private toDomain(data: {
    id: string;
    userId: string;
    bio: string;
    role: string;
    availabilities?: {
      id: string;
      professionalId: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      isActive: boolean;
    }[];
    createdAt: Date;
    updatedAt: Date;
  }): Professional {
    return Professional.fromPersistence({
      id: data.id,
      userId: data.userId,
      bio: data.bio,
      role: data.role,
      availabilities: data.availabilities?.map(a => this.toAvailabilityDomain(a)),
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  private toAvailabilityDomain(data: {
    id: string;
    professionalId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isActive: boolean;
  }): Availability {
    return Availability.fromPersistence({
      id: data.id,
      professionalId: data.professionalId,
      dayOfWeek: data.dayOfWeek,
      startTime: data.startTime,
      endTime: data.endTime,
      isActive: data.isActive,
    });
  }
}