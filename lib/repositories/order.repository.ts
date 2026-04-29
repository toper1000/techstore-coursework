import type { Order, OrderStatus } from '@/app/generated/prisma/client';
import type { OrderWithItems, CreateOrderInput } from '@/lib/types';
import { BaseRepository } from './base.repository';

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  image: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
} as const;

const orderInclude = {
  orderItems: { include: { product: true } },
  user: { select: safeUserSelect },
} as const;

export class OrderRepository extends BaseRepository {
  async findById(id: string): Promise<OrderWithItems | null> {
    return this.db.order.findUnique({
      where: { id },
      include: orderInclude,
    }) as Promise<OrderWithItems | null>;
  }

  async findByUserId(userId: string): Promise<OrderWithItems[]> {
    return this.db.order.findMany({
      where: { userId },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    }) as Promise<OrderWithItems[]>;
  }

  async findAll(): Promise<OrderWithItems[]> {
    return this.db.order.findMany({
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    }) as Promise<OrderWithItems[]>;
  }

  async findByStripeSessionId(stripeSessionId: string): Promise<Order | null> {
    return this.db.order.findUnique({ where: { stripeSessionId } });
  }

  async create(data: CreateOrderInput): Promise<Order> {
    return this.db.order.create({
      data: {
        userId: data.userId,
        totalAmount: data.totalAmount,
        shippingAddress: data.shippingAddress,
        stripeSessionId: data.stripeSessionId,
        orderItems: {
          create: data.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
    });
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    return this.db.order.update({ where: { id }, data: { status } });
  }

  async getDashboardStats(): Promise<{
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
  }> {
    const [totalOrders, pendingOrders, completedOrders, revenueResult] =
      await Promise.all([
        this.db.order.count(),
        this.db.order.count({ where: { status: 'PENDING' } }),
        this.db.order.count({ where: { status: 'DELIVERED' } }),
        this.db.order.aggregate({
          _sum: { totalAmount: true },
          where: { status: { not: 'CANCELLED' } },
        }),
      ]);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: Number(revenueResult._sum.totalAmount ?? 0),
    };
  }
}
