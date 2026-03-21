'use server';

import { ProductService } from '@/lib/services/product.service';
import type { ProductFilters, ActionResult, CreateProductInput } from '@/lib/types';
import type { Product } from '@/app/generated/prisma/client';

const productService = new ProductService();

export async function getProducts(filters: ProductFilters = {}) {
  return productService.getProducts(filters);
}

export async function getProductById(id: string): Promise<Product | null> {
  return productService.getProductById(id);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return productService.getFeaturedProducts();
}

export async function getCategories(): Promise<string[]> {
  return productService.getCategories();
}

export async function createProduct(
  data: CreateProductInput
): Promise<ActionResult<Product>> {
  return productService.createProduct(data);
}

export async function updateProduct(
  id: string,
  data: Partial<CreateProductInput>
): Promise<ActionResult<Product>> {
  return productService.updateProduct(id, data);
}

export async function deleteProduct(id: string): Promise<ActionResult<void>> {
  return productService.deleteProduct(id);
}
