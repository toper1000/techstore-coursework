import type { Product } from '@/app/generated/prisma/client';
import type { ProductFilters, PaginatedResult, ActionResult, CreateProductInput } from '@/lib/types';
import { ProductRepository } from '@/lib/repositories/product.repository';

export class ProductService {
  private readonly productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getProducts(filters: ProductFilters = {}): Promise<PaginatedResult<Product>> {
    return this.productRepository.findAll(filters);
  }

  async getProductById(id: string): Promise<Product | null> {
    return this.productRepository.findById(id);
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.productRepository.findFeatured();
  }

  async getCategories(): Promise<string[]> {
    return this.productRepository.findCategories();
  }

  async createProduct(data: CreateProductInput): Promise<ActionResult<Product>> {
    if (data.price <= 0) {
      return { success: false, error: 'Product price must be greater than zero.' };
    }
    if (data.stock < 0) {
      return { success: false, error: 'Stock cannot be negative.' };
    }

    const product = await this.productRepository.create(data);
    return { success: true, data: product };
  }

  async updateProduct(
    id: string,
    data: Partial<CreateProductInput>
  ): Promise<ActionResult<Product>> {
    const existing = await this.productRepository.findById(id);
    if (!existing) {
      return { success: false, error: 'Product not found.' };
    }

    const updated = await this.productRepository.update(id, data);
    return { success: true, data: updated };
  }

  async deleteProduct(id: string): Promise<ActionResult<void>> {
    const existing = await this.productRepository.findById(id);
    if (!existing) {
      return { success: false, error: 'Product not found.' };
    }

    await this.productRepository.delete(id);
    return { success: true, data: undefined };
  }
}
