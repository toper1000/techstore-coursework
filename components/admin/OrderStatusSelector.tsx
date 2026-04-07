'use client';

import { useState, useTransition } from 'react';
import { updateOrderStatus } from '@/lib/actions/order.actions';
import type { OrderStatus } from '@/app/generated/prisma/client';
import { Loader2 } from 'lucide-react';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

type OrderStatusSelectorProps = {
  orderId: string;
  currentStatus: OrderStatus;
};

export function OrderStatusSelector({ orderId, currentStatus }: OrderStatusSelectorProps) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleChange(newStatus: OrderStatus) {
    if (newStatus === status) return;
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, newStatus);
      if (result.success) {
        setStatus(newStatus);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="relative flex items-center gap-2">
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value as OrderStatus)}
        disabled={isPending}
        className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {isPending && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
