import type { User } from '@/app/generated/prisma/client';
import { BaseRepository } from './base.repository';

export class UserRepository extends BaseRepository {
  async findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<User> {
    return this.db.user.create({ data });
  }

  async findAll(): Promise<User[]> {
    return this.db.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRole(id: string, role: 'USER' | 'ADMIN'): Promise<User> {
    return this.db.user.update({ where: { id }, data: { role } });
  }
}
