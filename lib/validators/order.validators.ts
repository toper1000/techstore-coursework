import { z } from 'zod';

export const CheckoutSchema = z.object({
  shippingAddress: z.string().min(10, 'Please enter a complete shipping address'),
  city: z.string().min(2, 'City is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;
