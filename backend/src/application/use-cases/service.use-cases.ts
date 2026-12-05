import { inject, injectable } from 'inversify';
import { Service, ServiceProps } from '@domain/entities/service.entity';
import { SERVICE_REPOSITORY, ServiceRepository } from '@domain/repositories/service.repository';

export interface CreateServiceDTO {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  icon: string;
  imageUrl?: string;
  popular?: boolean;
  isActive?: boolean;
}

function toServiceCreateProps(dto: CreateServiceDTO): Omit<ServiceProps, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name: dto.name,
    description: dto.description,
    price: dto.price,
    durationMinutes: dto.durationMinutes,
    icon: dto.icon,
    imageUrl: dto.imageUrl,
    popular: dto.popular ?? false,
    isActive: dto.isActive ?? true,
  };
}

export interface UpdateServiceDTO {
  name?: string;
  description?: string;
  price?: number;
  durationMinutes?: number;
  icon?: string;
  imageUrl?: string | null;
  popular?: boolean;
  isActive?: boolean;
}

@injectable()
export class ServiceUseCases {
  constructor(
    @inject(SERVICE_REPOSITORY) private readonly serviceRepository: ServiceRepository
  ) {}

  async create(dto: CreateServiceDTO): Promise<Service> {
    const service = Service.create(toServiceCreateProps(dto));
    return this.serviceRepository.save(service);
  }

  async findById(id: string): Promise<Service | null> {
    return this.serviceRepository.findById(id);
  }

  async findAll(includeInactive = false): Promise<Service[]> {
    return this.serviceRepository.findAll(includeInactive);
  }

  async findPopular(): Promise<Service[]> {
    return this.serviceRepository.findPopular();
  }

  async update(id: string, dto: UpdateServiceDTO): Promise<Service> {
    const existing = await this.serviceRepository.findById(id);
    if (!existing) {
      throw new Error('Service not found');
    }
    const updated = existing.updateDetails(dto);
    return this.serviceRepository.save(updated);
  }

  async delete(id: string): Promise<void> {
    await this.serviceRepository.delete(id);
  }
}