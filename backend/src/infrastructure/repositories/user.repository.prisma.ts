import { injectable, inject } from 'inversify';
import { User, UserRole } from '@domain/entities/user.entity';
import { UserRepository, USER_REPOSITORY } from '@domain/repositories/user.repository';
import { prisma } from '@infrastructure/database/prisma.client';

@injectable()
export class PrismaUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? this.toDomain(user) : null;
  }

  async findByRole(role: UserRole): Promise<User[]> {
    const users = await prisma.user.findMany({ where: { role } });
    return users.map(this.toDomain);
  }

  async findAll(): Promise<User[]> {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map(this.toDomain);
  }

  async save(user: User): Promise<User> {
    const data = user.toPersistence();
    const saved = await prisma.user.upsert({
      where: { id: data.id },
      create: data,
      update: data,
    });
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }

  private toDomain(data: any): User {
    return User.fromPersistence({
      id: data.id,
      email: data.email,
      passwordHash: data.passwordHash,
      name: data.name,
      phone: data.phone,
      avatarUrl: data.avatarUrl,
      role: data.role as UserRole,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}