'use client';

import { ShoppingCart, Check } from 'lucide-react';
import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { addItem, openCart } from '@/store/cart.slice';
import type { SafeProduct } from '@/lib/repositories/product.repository';

type AddToCartButtonProps = {
  product: SafeProduct;
};

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const dispatch = useAppDispatch();
  const [justAdded, setJustAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  function handleAddToCart() {
    dispatch(
      addItem({
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
        quantity,
      })
    );
    dispatch(openCart());
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  }

  if (product.stock === 0) {
    return (
      <button
        disabled
        className="w-full py-4 rounded-xl font-semibold text-gray-400 bg-gray-100 cursor-not-allowed"
      >
        Out of Stock
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label htmlFor="qty" className="text-sm font-medium text-gray-700">
          Quantity
        </label>
        <div className="flex items-center border border-gray-200 rounded-lg">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 hover:bg-gray-50 transition-colors rounded-l-lg text-gray-700 font-medium"
          >
            −
          </button>
          <span id="qty" className="px-4 py-2 font-medium text-gray-900 min-w-[3rem] text-center">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-3 py-2 hover:bg-gray-50 transition-colors rounded-r-lg text-gray-700 font-medium"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={handleAddToCart}
        className={`w-full py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
          justAdded
            ? 'bg-green-600 text-white'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {justAdded ? (
          <>
            <Check className="w-5 h-5" />
            Added to Cart!
          </>
        ) : (
          <>
            <ShoppingCart className="w-5 h-5" />
            Add to Cart
          </>
        )}
      </button>
    </div>
  );
}
