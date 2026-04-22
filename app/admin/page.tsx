import type { Metadata } from 'next';
import { getAllOrdersAdmin, getDashboardStats } from '@/lib/actions/order.actions';
import { Badge } from '@/components/ui/Badge';
import { OrderStatusSelector } from '@/components/admin/OrderStatusSelector';
import {
  Package,
  DollarSign,
  Clock,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react';
import type { OrderStatus } from '@/app/generated/prisma/client';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Manage orders and view store statistics.',
};

const statusVariantMap: Record<OrderStatus, 'info' | 'warning' | 'default' | 'success' | 'danger'> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default async function AdminPage() {
  const [stats, orders] = await Promise.all([
    getDashboardStats(),
    getAllOrdersAdmin(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage orders and monitor store performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Total Orders',
            value: stats.totalOrders,
            icon: ShoppingBag,
            color: 'bg-blue-50 text-blue-600',
          },
          {
            label: 'Total Revenue',
            value: `$${stats.totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            color: 'bg-green-50 text-green-600',
          },
          {
            label: 'Pending',
            value: stats.pendingOrders,
            icon: Clock,
            color: 'bg-yellow-50 text-yellow-600',
          },
          {
            label: 'Delivered',
            value: stats.completedOrders,
            icon: CheckCircle,
            color: 'bg-emerald-50 text-emerald-600',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">All Orders</h2>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Order
                  </th>
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Customer
                  </th>
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Date
                  </th>
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Total
                  </th>
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-medium text-gray-600 uppercase tracking-wide px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-mono text-sm text-gray-900">
                        {order.id.slice(0, 8)}...
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{order.user.name}</p>
                      <p className="text-xs text-gray-500">{order.user.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-900">
                        ${Number(order.totalAmount).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusVariantMap[order.status]}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusSelector
                        orderId={order.id}
                        currentStatus={order.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
