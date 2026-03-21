import type { User, Product, Order, OrderItem, Role, OrderStatus } from '@/app/generated/prisma/client';

export type { User, Product, Order, OrderItem, Role, OrderStatus };

export type SafeUser = Omit<User, 'password'>;

export type ProductWithDetails = Product;

export type OrderWithItems = Order & {
  orderItems: (OrderItem & {
    product: Product;
  })[];
  user: SafeUser;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
};

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ProductFilters = {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  page?: number;
  pageSize?: number;
};

export type CreateProductInput = {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
  featured?: boolean;
};

export type CreateOrderInput = {
  userId: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalAmount: number;
  shippingAddress?: string;
  stripeSessionId?: string;
};

export type UpdateOrderStatusInput = {
  orderId: string;
  status: OrderStatus;
};
