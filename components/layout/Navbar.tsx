'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { ShoppingCart, Cpu, User, LogOut, LayoutDashboard, Menu, X, Package } from 'lucide-react';
import { useState } from 'react';
import { useCartItemCount, useAppDispatch } from '@/store/hooks';
import { toggleCart } from '@/store/cart.slice';

export function Navbar() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const cartItemCount = useCartItemCount();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
            <Cpu className="w-6 h-6" />
            <span>TechStore</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/products"
              className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
            >
              Products
            </Link>
            {session?.user && (
              <Link
                href="/orders"
                className="flex items-center gap-1 text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                <Package className="w-4 h-4" />
                My Orders
              </Link>
            )}
            {session?.user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => dispatch(toggleCart())}
              className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>

            {session?.user ? (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  Hi, {session.user.name?.split(' ')[0]}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600 transition-colors p-2"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 transition-colors p-2"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
              </div>
            )}

            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 mt-2 pt-2 space-y-2">
            <Link
              href="/products"
              className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Products
            </Link>
            {session?.user && (
              <Link
                href="/orders"
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                My Orders
              </Link>
            )}
            {session?.user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Admin Dashboard
              </Link>
            )}
            {session?.user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut({ callbackUrl: '/' });
                }}
                className="block w-full text-left px-3 py-2 text-red-600 font-medium"
              >
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth/login"
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
