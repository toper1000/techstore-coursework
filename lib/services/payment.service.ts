import Stripe from 'stripe';
import type { CartItem } from '@/lib/types';

export class PaymentService {
  private readonly stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-04-30.basil',
    });
  }

  async createCheckoutSession(
    cartItems: CartItem[],
    userId: string,
    customerEmail: string,
    shippingAddress: string
  ): Promise<{ sessionId: string; url: string }> {
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = cartItems.map(
      (item) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: [item.imageUrl],
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })
    );

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/cancelled`,
      customer_email: customerEmail,
      metadata: {
        userId,
        shippingAddress,
        cartItems: JSON.stringify(
          cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
          }))
        ),
      },
    });

    return { sessionId: session.id, url: session.url! };
  }

  async retrieveSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return this.stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });
  }

  async constructWebhookEvent(
    payload: string,
    signature: string
  ): Promise<Stripe.Event> {
    return this.stripe.webhooks.constructEventAsync(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  }
}
