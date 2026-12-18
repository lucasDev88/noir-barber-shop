import type { Service } from '../entities/service.entity';

export interface ServiceRepository {
  findById(id: string): Promise<Service | null>;
  findAll(includeInactive?: boolean): Promise<Service[]>;
  findPopular(): Promise<Service[]>;
  findByIds(ids: string[]): Promise<Service[]>;
  save(service: Service): Promise<Service>;
  delete(id: string): Promise<void>;
}

export const SERVICE_REPOSITORY = Symbol('ServiceRepository');