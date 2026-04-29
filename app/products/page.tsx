import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/product/ProductCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { getProducts, getCategories } from '@/lib/actions/product.actions';
import { ProductFiltersPanel } from '@/components/product/ProductFiltersPanel';

export const metadata: Metadata = {
  title: 'All Products',
  description: 'Browse our complete catalog of premium tech products.',
};

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    search?: string;
    page?: string;
    featured?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const [result, categories] = await Promise.all([
    getProducts({
      category: params.category,
      search: params.search,
      featured: params.featured === 'true' ? true : undefined,
      page,
      pageSize: 12,
    }),
    getCategories(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {params.category ?? 'All Products'}
        </h1>
        <p className="text-gray-600 mt-1">
          {result.total} {result.total === 1 ? 'product' : 'products'} found
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 flex-shrink-0">
          <ProductFiltersPanel
            categories={categories}
            selectedCategory={params.category}
            searchQuery={params.search}
          />
        </aside>

        <div className="flex-1">
          <Suspense fallback={<LoadingSpinner text="Loading products..." />}>
            {result.items.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-600 text-lg mb-4">No products found.</p>
                <p className="text-gray-500 text-sm">Try adjusting your filters.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {result.items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {result.totalPages > 1 && (
                  <div className="mt-8 flex justify-center gap-2">
                    {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                      <Link
                        key={p}
                        href={`/products?${new URLSearchParams({
                          ...(params.category && { category: params.category }),
                          ...(params.search && { search: params.search }),
                          ...(params.featured && { featured: params.featured }),
                          page: String(p),
                        }).toString()}`}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          p === page
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-500'
                        }`}
                      >
                        {p}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </Suspense>
        </div>
      </div>
    </div>
  );
}
