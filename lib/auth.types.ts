import type { DefaultSession } from 'next-auth';
import type { Role } from '@/app/generated/prisma/client';

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      id: string;
      role: Role;
    };
  }

  interface User {
    role?: Role;
  }

  interface JWT {
    id?: string;
    role?: Role;
  }
}
