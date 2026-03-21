'use server';

import { auth } from '@/lib/auth';
import { PaymentService } from '@/lib/services/payment.service';
import { OrderService } from '@/lib/services/order.service';
import type { CartItem, ActionResult } from '@/lib/types';

const paymentService = new PaymentService();
const orderService = new OrderService();

export async function createStripeCheckoutSession(
  cartItems: CartItem[],
  shippingAddress: string
): Promise<ActionResult<{ url: string }>> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return { success: false, error: 'You must be logged in to checkout.' };
  }

  if (cartItems.length === 0) {
    return { success: false, error: 'Your cart is empty.' };
  }

  const { url } = await paymentService.createCheckoutSession(
    cartItems,
    session.user.id,
    session.user.email,
    shippingAddress
  );

  return { success: true, data: { url } };
}

export async function fulfillOrderAfterPayment(
  stripeSessionId: string
): Promise<ActionResult<{ orderId: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: 'Unauthorized.' };
  }

  const stripeSession = await paymentService.retrieveSession(stripeSessionId);

  if (stripeSession.payment_status !== 'paid') {
    return { success: false, error: 'Payment has not been completed.' };
  }

  const cartItemsRaw = stripeSession.metadata?.cartItems;
  if (!cartItemsRaw) {
    return { success: false, error: 'Order details not found.' };
  }

  const cartItems = JSON.parse(cartItemsRaw) as Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;

  const totalAmount = Number(stripeSession.amount_total) / 100;

  const result = await orderService.fulfillStripeOrder(
    stripeSessionId,
    session.user.id,
    cartItems,
    totalAmount,
    stripeSession.metadata?.shippingAddress
  );

  if (!result.success) {
    return { success: false, error: result.error };
  }

  return { success: true, data: { orderId: result.data.id } };
}
