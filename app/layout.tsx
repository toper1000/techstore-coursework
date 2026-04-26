import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartSidebar } from '@/components/cart/CartSidebar';
import { auth } from '@/lib/auth';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'TechStore — Premium Electronics',
    template: '%s | TechStore',
  },
  description:
    'TechStore is your premier destination for cutting-edge technology. Shop laptops, smartphones, audio, and more.',
  keywords: ['electronics', 'technology', 'laptops', 'smartphones', 'TechStore'],
  openGraph: {
    type: 'website',
    title: 'TechStore — Premium Electronics',
    description: 'Your premier destination for cutting-edge technology.',
    siteName: 'TechStore',
  },
};

export const viewport = {
  colorScheme: 'light' as const,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <Providers session={session}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartSidebar />
        </Providers>
      </body>
    </html>
  );
}
