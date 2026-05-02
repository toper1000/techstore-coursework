import { PrismaClient } from '@/app/generated/prisma/client';
import { DatabaseContext } from '@/lib/database';

export abstract class BaseRepository {
  protected readonly db: PrismaClient;

  constructor() {
    this.db = DatabaseContext.getInstance().prisma;
  }
}
