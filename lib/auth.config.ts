import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  providers: [],
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isAdmin = (auth?.user as { role?: string } | undefined)?.role === 'ADMIN';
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
