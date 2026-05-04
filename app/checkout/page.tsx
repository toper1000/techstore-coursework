'use client';

import { useCart, useCartTotal } from '@/store/hooks';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CheckoutSchema, type CheckoutInput } from '@/lib/validators/order.validators';
import { createStripeCheckoutSession } from '@/lib/actions/payment.actions';
import { ShoppingBag, Lock } from 'lucide-react';

export default function CheckoutPage() {
  const { items } = useCart();
  const total = useCartTotal();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(CheckoutSchema),
  });

  async function onSubmit(data: CheckoutInput) {
    setServerError(null);

    const fullAddress = `${data.shippingAddress}, ${data.city}, ${data.postalCode}, ${data.country}`;

    const checkoutItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const result = await createStripeCheckoutSession(checkoutItems, fullAddress);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    window.location.assign(result.data.url);
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
        <p className="text-gray-600 mb-8">Add some products before checking out.</p>
        <Link
          href="/products"
          className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
            <div className="space-y-4">
              <Input
                label="Street address"
                placeholder="123 Main St"
                error={errors.shippingAddress?.message}
                {...register('shippingAddress')}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  placeholder="New York"
                  error={errors.city?.message}
                  {...register('city')}
                />
                <Input
                  label="Postal code"
                  placeholder="10001"
                  error={errors.postalCode?.message}
                  {...register('postalCode')}
                />
              </div>
              <Input
                label="Country"
                placeholder="United States"
                error={errors.country?.message}
                {...register('country')}
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
            <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Test Mode Payment</p>
              <p>Use card <code className="bg-blue-100 px-1 rounded">4242 4242 4242 4242</code> with any future expiry and any 3-digit CVC.</p>
            </div>
          </div>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
              {serverError}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            <Lock className="w-4 h-4" />
            Pay ${total.toFixed(2)} with Stripe
          </Button>
        </form>

        <div className="lg:sticky lg:top-24 h-fit">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Order Summary ({items.length} {items.length === 1 ? 'item' : 'items'})
            </h2>
            <ul className="divide-y divide-gray-100 mb-4">
              {items.map((item) => (
                <li key={item.productId} className="py-3 flex gap-3">
                  <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-50">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
