import type { Order, OrderStatus } from '@/app/generated/prisma/client';
import type { OrderWithItems, ActionResult, CreateOrderInput } from '@/lib/types';
import { prisma } from '@/lib/database';
import { OrderRepository } from '@/lib/repositories/order.repository';
import { ProductRepository } from '@/lib/repositories/product.repository';

export class OrderService {
  private readonly orderRepository: OrderRepository;
  private readonly productRepository: ProductRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.productRepository = new ProductRepository();
  }

  async getOrderById(id: string): Promise<OrderWithItems | null> {
    return this.orderRepository.findById(id);
  }

  async getOrdersByUser(userId: string): Promise<OrderWithItems[]> {
    return this.orderRepository.findByUserId(userId);
  }

  async getAllOrders(): Promise<OrderWithItems[]> {
    return this.orderRepository.findAll();
  }

  async createOrder(data: CreateOrderInput): Promise<ActionResult<Order>> {
    try {
      const order = await prisma.$transaction(async (tx) => {
        for (const item of data.items) {
          const decremented = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (decremented.count === 0) {
            const product = await tx.product.findUnique({
              where: { id: item.productId },
            });
            if (!product) {
              throw new Error(`Product ${item.productId} not found.`);
            }
            throw new Error(
              `Insufficient stock for "${product.name}". Available: ${product.stock}.`
            );
          }
        }

        return tx.order.create({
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
      });

      return { success: true, data: order };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create order.';
      return { success: false, error: message };
    }
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<ActionResult<Order>> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      return { success: false, error: 'Order not found.' };
    }

    const updated = await this.orderRepository.updateStatus(orderId, status);
    return { success: true, data: updated };
  }

  async getDashboardStats() {
    return this.orderRepository.getDashboardStats();
  }

  async fulfillStripeOrder(
    stripeSessionId: string,
    userId: string,
    items: CreateOrderInput['items'],
    totalAmount: number,
    shippingAddress?: string
  ): Promise<ActionResult<Order>> {
    const existingOrder = await this.orderRepository.findByStripeSessionId(stripeSessionId);
    if (existingOrder) {
      return { success: true, data: existingOrder };
    }

    return this.createOrder({
      userId,
      items,
      totalAmount,
      shippingAddress,
      stripeSessionId,
    });
  }
}
