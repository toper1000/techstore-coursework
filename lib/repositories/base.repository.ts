import { PrismaClient } from '@/app/generated/prisma/client';
import { prisma } from '@/lib/database';

export abstract class BaseRepository {
  protected readonly db: PrismaClient;

  constructor() {
    this.db = prisma;
  }
}
