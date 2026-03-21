'use server';

import { auth } from '@/lib/auth';
import { OrderService } from '@/lib/services/order.service';
import type { ActionResult, OrderWithItems } from '@/lib/types';
import type { Order, OrderStatus } from '@/app/generated/prisma/client';

const orderService = new OrderService();

export async function getMyOrders(): Promise<OrderWithItems[]> {
  const session = await auth();
  if (!session?.user?.id) return [];
  return orderService.getOrdersByUser(session.user.id);
}

export async function getAllOrdersAdmin(): Promise<OrderWithItems[]> {
  const session = await auth();
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
  return orderService.getAllOrders();
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<ActionResult<Order>> {
  const session = await auth();
  if (session?.user?.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized' };
  }
  return orderService.updateOrderStatus(orderId, status);
}

export async function getDashboardStats() {
  const session = await auth();
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
  return orderService.getDashboardStats();
}
