import { PrismaClient } from '@/app/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

declare global {
  var __databaseContext: DatabaseContext | undefined;
}

export class DatabaseContext {
  private static instance: DatabaseContext | null = null;
  private readonly client: PrismaClient;

  private constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL!,
    });
    this.client = new PrismaClient({ adapter });
  }

  static getInstance(): DatabaseContext {
    if (process.env.NODE_ENV !== 'production' && globalThis.__databaseContext) {
      return globalThis.__databaseContext;
    }

    if (!DatabaseContext.instance) {
      DatabaseContext.instance = new DatabaseContext();
      if (process.env.NODE_ENV !== 'production') {
        globalThis.__databaseContext = DatabaseContext.instance;
      }
    }

    return DatabaseContext.instance;
  }

  get prisma(): PrismaClient {
    return this.client;
  }
}

export const prisma = DatabaseContext.getInstance().prisma;
