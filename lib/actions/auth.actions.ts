'use server';

import { signIn, signOut } from '@/lib/auth';
import { UserService } from '@/lib/services/user.service';
import type { RegisterInput } from '@/lib/validators/auth.validators';
import type { ActionResult } from '@/lib/types';
import type { SafeUser } from '@/lib/types';
import { AuthError } from 'next-auth';

const userService = new UserService();

export async function registerUser(
  input: RegisterInput
): Promise<ActionResult<SafeUser>> {
  return userService.registerUser(input);
}

export async function loginWithCredentials(
  email: string,
  password: string
): Promise<ActionResult<void>> {
  try {
    await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { success: false, error: 'Invalid email or password.' };
        default:
          return { success: false, error: 'Authentication failed. Please try again.' };
      }
    }
    return { success: false, error: 'An unexpected error occurred.' };
  }
}

export async function logoutUser(): Promise<void> {
  await signOut({ redirectTo: '/' });
}
