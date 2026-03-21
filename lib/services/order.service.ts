import type { Order, OrderStatus } from '@/app/generated/prisma/client';
import type { OrderWithItems, ActionResult, CreateOrderInput } from '@/lib/types';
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
    for (const item of data.items) {
      const product = await this.productRepository.findById(item.productId);
      if (!product) {
        return { success: false, error: `Product ${item.productId} not found.` };
      }
      if (product.stock < item.quantity) {
        return {
          success: false,
          error: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        };
      }
    }

    const order = await this.orderRepository.create(data);

    await Promise.all(
      data.items.map((item) =>
        this.productRepository.decrementStock(item.productId, item.quantity)
      )
    );

    return { success: true, data: order };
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
