import type { Product } from '@/app/generated/prisma/client';
import type { ProductFilters, PaginatedResult, CreateProductInput } from '@/lib/types';
import { BaseRepository } from './base.repository';

export class ProductRepository extends BaseRepository {
  async findById(id: string): Promise<Product | null> {
    return this.db.product.findUnique({ where: { id } });
  }

  async findAll(filters: ProductFilters = {}): Promise<PaginatedResult<Product>> {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      featured,
      page = 1,
      pageSize = 12,
    } = filters;

    const where = {
      ...(category && { category }),
      ...(featured !== undefined && { featured }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined && { gte: minPrice }),
              ...(maxPrice !== undefined && { lte: maxPrice }),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.db.product.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findFeatured(): Promise<Product[]> {
    return this.db.product.findMany({
      where: { featured: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findCategories(): Promise<string[]> {
    const result = await this.db.product.findMany({
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });
    return result.map((r) => r.category);
  }

  async create(data: CreateProductInput): Promise<Product> {
    return this.db.product.create({ data });
  }

  async update(id: string, data: Partial<CreateProductInput>): Promise<Product> {
    return this.db.product.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Product> {
    return this.db.product.delete({ where: { id } });
  }

  async decrementStock(id: string, quantity: number): Promise<Product> {
    return this.db.product.update({
      where: { id },
      data: { stock: { decrement: quantity } },
    });
  }
}
