import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/services/payment.service';
import { OrderService } from '@/lib/services/order.service';

const paymentService = new PaymentService();
const orderService = new OrderService();

export async function POST(request: NextRequest): Promise<NextResponse> {
  const payload = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event;
  try {
    event = await paymentService.constructWebhookEvent(payload, signature);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 }
    );
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    if (session.payment_status === 'paid') {
      const { userId, shippingAddress, cart } = session.metadata ?? {};

      if (userId && cart) {
        try {
          const cartItems = paymentService.parseCompactCart(cart);
          const resolvedItems = await paymentService.resolveOrderItems(cartItems);
          await orderService.fulfillStripeOrder(
            session.id,
            userId,
            resolvedItems,
            Number(session.amount_total) / 100,
            shippingAddress
          );
        } catch (err) {
          console.error('[stripe-webhook] fulfillment failed:', err);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
