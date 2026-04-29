'use server';

import { auth } from '@/lib/auth';
import { PaymentService, type CheckoutLineInput } from '@/lib/services/payment.service';
import { OrderService } from '@/lib/services/order.service';
import type { ActionResult } from '@/lib/types';

const paymentService = new PaymentService();
const orderService = new OrderService();

export async function createStripeCheckoutSession(
  items: CheckoutLineInput[],
  shippingAddress: string
): Promise<ActionResult<{ url: string }>> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return { success: false, error: 'You must be logged in to checkout.' };
  }

  if (items.length === 0) {
    return { success: false, error: 'Your cart is empty.' };
  }

  if (items.some((item) => !item.productId || item.quantity < 1)) {
    return { success: false, error: 'Invalid cart contents.' };
  }

  try {
    const { url } = await paymentService.createCheckoutSession(
      items,
      session.user.id,
      session.user.email,
      shippingAddress
    );
    return { success: true, data: { url } };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed.';
    return { success: false, error: message };
  }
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

  if (stripeSession.metadata?.userId !== session.user.id) {
    return { success: false, error: 'This order does not belong to you.' };
  }

  const cartRaw = stripeSession.metadata?.cart;
  if (!cartRaw) {
    return { success: false, error: 'Order details not found.' };
  }

  try {
    const cartItems = paymentService.parseCompactCart(cartRaw);
    const resolvedItems = await paymentService.resolveOrderItems(cartItems);
    const totalAmount = Number(stripeSession.amount_total) / 100;

    const result = await orderService.fulfillStripeOrder(
      stripeSessionId,
      session.user.id,
      resolvedItems,
      totalAmount,
      stripeSession.metadata?.shippingAddress
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, data: { orderId: result.data.id } };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Order fulfillment failed.';
    return { success: false, error: message };
  }
}
