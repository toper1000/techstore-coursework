import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getProductById, getProducts } from '@/lib/actions/product.actions';
import { AddToCartButton } from '@/components/product/AddToCartButton';
import { Badge } from '@/components/ui/Badge';
import { Star, Package, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: [{ url: product.imageUrl }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const relatedResult = await getProducts({
    category: product.category,
    pageSize: 4,
  });

  const relatedProducts = relatedResult.items.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
          {product.featured && (
            <div className="absolute top-4 left-4 bg-blue-600 text-white text-sm font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-current" />
              Featured
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info">{product.category}</Badge>
              {product.stock === 0 ? (
                <Badge variant="danger">Out of Stock</Badge>
              ) : product.stock <= 5 ? (
                <Badge variant="warning">Low Stock</Badge>
              ) : (
                <Badge variant="success">In Stock</Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-4xl font-bold text-blue-600">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Package className="w-4 h-4" />
            {product.stock > 0
              ? `${product.stock} units available`
              : 'Currently out of stock'}
          </div>

          <AddToCartButton product={product} />

          <div className="border-t border-gray-100 pt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Category</span>
              <p className="font-medium text-gray-900 mt-1">{product.category}</p>
            </div>
            <div>
              <span className="text-gray-500">Availability</span>
              <p className="font-medium text-gray-900 mt-1">
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((related) => (
              <Link
                key={related.id}
                href={`/products/${related.id}`}
                className="bg-white rounded-xl border border-gray-100 hover:shadow-md transition-shadow p-4 flex gap-4"
              >
                <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-50">
                  <Image
                    src={related.imageUrl}
                    alt={related.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm line-clamp-2">{related.name}</p>
                  <p className="text-blue-600 font-semibold mt-1">
                    ${Number(related.price).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
