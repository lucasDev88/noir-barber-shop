import { injectable } from 'inversify';
import { User, UserRole } from '@domain/entities/user.entity';
import { UserRepository } from '@domain/repositories/user.repository';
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
    return users.map(u => this.toDomain(u));
  }

  async findAll(): Promise<User[]> {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map(u => this.toDomain(u));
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

  private toDomain(data: {
    id: string;
    email: string;
    passwordHash: string;
    name: string;
    phone: string | null;
    avatarUrl: string | null;
    role: string;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    // Prisma returns enum fields as strings; values match domain enum exactly
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-assignment
    const role = data.role as UserRole;
    const { role: _role, ...rest } = data;
    return User.fromPersistence({
      ...rest,
      role,
    });
  }
}