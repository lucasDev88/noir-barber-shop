import type { Professional } from '../entities/professional.entity';
import type { Availability } from '../entities/availability.entity';

export interface ProfessionalRepository {
  findById(id: string): Promise<Professional | null>;
  findByUserId(userId: string): Promise<Professional | null>;
  findAll(): Promise<Professional[]>;
  findWithServices(): Promise<Professional[]>;
  findWithAvailabilities(): Promise<Professional[]>;
  save(professional: Professional): Promise<Professional>;
  saveAvailability(availability: Availability): Promise<Availability>;
  findAvailabilitiesByProfessional(professionalId: string): Promise<Availability[]>;
  delete(id: string): Promise<void>;
  deleteAvailability(id: string): Promise<void>;
}

export const PROFESSIONAL_REPOSITORY = Symbol('ProfessionalRepository');