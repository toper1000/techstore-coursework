import type { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getMyOrders } from '@/lib/actions/order.actions';
import { Badge } from '@/components/ui/Badge';
import { Package, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@/app/generated/prisma/client';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View your order history.',
};

const statusVariantMap: Record<OrderStatus, 'info' | 'warning' | 'default' | 'success' | 'danger'> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/orders');
  }

  const orders = await getMyOrders();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Package className="w-6 h-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to see your orders here.</p>
          <Link
            href="/products"
            className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order ID</p>
                  <p className="font-mono text-sm text-gray-900">{order.id}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariantMap[order.status]}>{order.status}</Badge>
                  <span className="text-lg font-bold text-gray-900">
                    ${Number(order.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-600 mb-3">
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <ul className="space-y-2">
                  {order.orderItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">
                        {item.product.name} × {item.quantity}
                      </span>
                      <span className="font-medium text-gray-900">
                        ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
