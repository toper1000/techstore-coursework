import type { NextAuthConfig } from 'next-auth';
import type { Role } from '@/app/generated/prisma/client';

export const authConfig: NextAuthConfig = {
  trustHost: true,
  providers: [],
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isAdmin = auth?.user?.role === 'ADMIN';
      const { pathname } = request.nextUrl;

      if (pathname.startsWith('/admin')) {
        if (!isLoggedIn) return false;
        if (!isAdmin) return Response.redirect(new URL('/', request.nextUrl));
        return true;
      }

      if (pathname.startsWith('/checkout') || pathname.startsWith('/orders')) {
        return isLoggedIn;
      }

      if (pathname.startsWith('/auth')) {
        if (isLoggedIn) return Response.redirect(new URL('/', request.nextUrl));
        return true;
      }

      return true;
    },
  },
};
