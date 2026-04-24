'use server';

import { ProductService } from '@/lib/services/product.service';
import type { ProductFilters, ActionResult, CreateProductInput } from '@/lib/types';
import type { SafeProduct } from '@/lib/repositories/product.repository';

const productService = new ProductService();

export async function getProducts(filters: ProductFilters = {}) {
  return productService.getProducts(filters);
}

export async function getProductById(id: string): Promise<SafeProduct | null> {
  return productService.getProductById(id);
}

export async function getFeaturedProducts(): Promise<SafeProduct[]> {
  return productService.getFeaturedProducts();
}

export async function getCategories(): Promise<string[]> {
  return productService.getCategories();
}

export async function createProduct(
  data: CreateProductInput
): Promise<ActionResult<SafeProduct>> {
  return productService.createProduct(data);
}

export async function updateProduct(
  id: string,
  data: Partial<CreateProductInput>
): Promise<ActionResult<SafeProduct>> {
  return productService.updateProduct(id, data);
}

export async function deleteProduct(id: string): Promise<ActionResult<void>> {
  return productService.deleteProduct(id);
}
