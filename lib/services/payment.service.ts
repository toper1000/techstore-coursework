import Stripe from 'stripe';
import { ProductRepository } from '@/lib/repositories/product.repository';

export type CheckoutLineInput = {
  productId: string;
  quantity: number;
};

export type ResolvedCheckout = {
  url: string;
  sessionId: string;
};

export class PaymentService {
  private readonly stripe: Stripe;
  private readonly productRepository: ProductRepository;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2026-04-22.dahlia',
    });
    this.productRepository = new ProductRepository();
  }

  async createCheckoutSession(
    items: CheckoutLineInput[],
    userId: string,
    customerEmail: string,
    shippingAddress: string
  ): Promise<ResolvedCheckout> {
    const lineItems = await Promise.all(
      items.map(async (item) => {
        const product = await this.productRepository.findById(item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} not found.`);
        }
        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for "${product.name}". Available: ${product.stock}.`
          );
        }
        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.name,
              images: [product.imageUrl],
            },
            unit_amount: Math.round(product.price * 100),
          },
          quantity: item.quantity,
        };
      })
    );

    const compactCart = items
      .map((item) => `${item.productId}:${item.quantity}`)
      .join(',');

    if (compactCart.length > 480) {
      throw new Error('Cart contains too many items for a single checkout session.');
    }

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/cancelled`,
      customer_email: customerEmail,
      metadata: {
        userId,
        shippingAddress: shippingAddress.slice(0, 500),
        cart: compactCart,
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

  parseCompactCart(cart: string): CheckoutLineInput[] {
    return cart
      .split(',')
      .filter(Boolean)
      .map((entry) => {
        const [productId, qty] = entry.split(':');
        return { productId, quantity: Number(qty) };
      });
  }

  async resolveOrderItems(
    items: CheckoutLineInput[]
  ): Promise<Array<{ productId: string; quantity: number; unitPrice: number }>> {
    return Promise.all(
      items.map(async (item) => {
        const product = await this.productRepository.findById(item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} not found.`);
        }
        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price,
        };
      })
    );
  }
}
