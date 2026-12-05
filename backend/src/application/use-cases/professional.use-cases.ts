import { inject, injectable } from 'inversify';
import { Professional } from '@domain/entities/professional.entity';
import { Availability } from '@domain/entities/availability.entity';
import { AvailabilityProps } from '@domain/entities/availability.entity';
import { PROFESSIONAL_REPOSITORY, ProfessionalRepository } from '@domain/repositories/professional.repository';

export interface CreateProfessionalDTO {
  userId: string;
  bio: string;
  role: string;
  specialties?: string[];
  serviceIds?: string[];
  availabilities?: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

export interface UpdateProfessionalDTO {
  bio?: string;
  role?: string;
}

@injectable()
export class ProfessionalUseCases {
  constructor(
    @inject(PROFESSIONAL_REPOSITORY) private readonly professionalRepository: ProfessionalRepository
  ) {}

  async create(dto: CreateProfessionalDTO): Promise<Professional> {
    const professional = Professional.create({
      userId: dto.userId,
      bio: dto.bio,
      role: dto.role,
    });
    return this.professionalRepository.save(professional);
  }

  async findById(id: string): Promise<Professional | null> {
    return this.professionalRepository.findById(id);
  }

  async findByUserId(userId: string): Promise<Professional | null> {
    return this.professionalRepository.findByUserId(userId);
  }

  async findAll(): Promise<Professional[]> {
    return this.professionalRepository.findAll();
  }

  async findWithServices(): Promise<Professional[]> {
    return this.professionalRepository.findWithServices();
  }

  async findWithAvailabilities(): Promise<Professional[]> {
    return this.professionalRepository.findWithAvailabilities();
  }

  async update(id: string, dto: UpdateProfessionalDTO): Promise<Professional> {
    const existing = await this.professionalRepository.findById(id);
    if (!existing) {
      throw new Error('Professional not found');
    }
    const updated = existing.updateDetails(dto);
    return this.professionalRepository.save(updated);
  }

  async addAvailability(professionalId: string, availability: Omit<AvailabilityProps, 'id' | 'professionalId' | 'isActive'> & { isActive?: boolean }): Promise<Availability> {
    const professional = await this.professionalRepository.findById(professionalId);
    if (!professional) {
      throw new Error('Professional not found');
    }
    const newAvailability = Availability.create({
      ...availability,
      isActive: availability.isActive ?? true,
      professionalId,
    });
    return this.professionalRepository.saveAvailability(newAvailability);
  }

  async removeAvailability(availabilityId: string): Promise<void> {
    await this.professionalRepository.deleteAvailability(availabilityId);
  }

  async delete(id: string): Promise<void> {
    await this.professionalRepository.delete(id);
  }
}