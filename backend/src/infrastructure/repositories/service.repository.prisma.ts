import { injectable } from 'inversify';
import { Service } from '@domain/entities/service.entity';
import { ServiceRepository, SERVICE_REPOSITORY } from '@domain/repositories/service.repository';
import { prisma } from '@infrastructure/database/prisma.client';

@injectable()
export class PrismaServiceRepository implements ServiceRepository {
  async findById(id: string): Promise<Service | null> {
    const service = await prisma.service.findUnique({ where: { id } });
    return service ? this.toDomain(service) : null;
  }

  async findAll(includeInactive = false): Promise<Service[]> {
    const services = await prisma.service.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { name: 'asc' },
    });
    return services.map(this.toDomain);
  }

  async findPopular(): Promise<Service[]> {
    const services = await prisma.service.findMany({
      where: { popular: true, isActive: true },
      orderBy: { name: 'asc' },
    });
    return services.map(this.toDomain);
  }

  async findByIds(ids: string[]): Promise<Service[]> {
    const services = await prisma.service.findMany({
      where: { id: { in: ids } },
    });
    return services.map(this.toDomain);
  }

  async save(service: Service): Promise<Service> {
    const data = service.toPersistence();
    const saved = await prisma.service.upsert({
      where: { id: data.id },
      create: data,
      update: data,
    });
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await prisma.service.delete({ where: { id } });
  }

  private toDomain(data: any): Service {
    return Service.fromPersistence({
      id: data.id,
      name: data.name,
      description: data.description,
      price: data.price,
      durationMinutes: data.durationMinutes,
      icon: data.icon,
      imageUrl: data.imageUrl,
      popular: data.popular,
      isActive: data.isActive,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}