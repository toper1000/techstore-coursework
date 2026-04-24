import type { Product } from "@/app/generated/prisma/client";
import type {
    ProductFilters,
    PaginatedResult,
    CreateProductInput,
} from "@/lib/types";
import { BaseRepository } from "./base.repository";

// Створюємо безпечний тип для фронтенду, замінюючи Decimal на звичайний number
export type SafeProduct = Omit<Product, "price"> & { price: number };

export class ProductRepository extends BaseRepository {
    // Приватний метод для конвертації Decimal в number
    private serializeProduct(product: Product): SafeProduct {
        return {
            ...product,
            price: product.price.toNumber(),
        };
    }

    async findById(id: string): Promise<SafeProduct | null> {
        const product = await this.db.product.findUnique({ where: { id } });
        return product ? this.serializeProduct(product) : null;
    }

    async findAll(
        filters: ProductFilters = {},
    ): Promise<PaginatedResult<SafeProduct>> {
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
                    {
                        name: {
                            contains: search,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        description: {
                            contains: search,
                            mode: "insensitive" as const,
                        },
                    },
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
                orderBy: { createdAt: "desc" },
            }),
            this.db.product.count({ where }),
        ]);

        return {
            items: items.map((item) => this.serializeProduct(item)),
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    }

    async findFeatured(): Promise<SafeProduct[]> {
        const products = await this.db.product.findMany({
            where: { featured: true },
            take: 6,
            orderBy: { createdAt: "desc" },
        });
        return products.map((p) => this.serializeProduct(p));
    }

    async findCategories(): Promise<string[]> {
        const result = await this.db.product.findMany({
            select: { category: true },
            distinct: ["category"],
            orderBy: { category: "asc" },
        });
        return result.map((r) => r.category);
    }

    async create(data: CreateProductInput): Promise<SafeProduct> {
        const product = await this.db.product.create({ data });
        return this.serializeProduct(product);
    }

    async update(
        id: string,
        data: Partial<CreateProductInput>,
    ): Promise<SafeProduct> {
        const product = await this.db.product.update({ where: { id }, data });
        return this.serializeProduct(product);
    }

    async delete(id: string): Promise<SafeProduct> {
        const product = await this.db.product.delete({ where: { id } });
        return this.serializeProduct(product);
    }

    async decrementStock(id: string, quantity: number): Promise<SafeProduct> {
        const product = await this.db.product.update({
            where: { id },
            data: { stock: { decrement: quantity } },
        });
        return this.serializeProduct(product);
    }
}
