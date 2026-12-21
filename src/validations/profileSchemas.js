import { z } from 'zod';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password cannot exceed 72 characters.')
  .regex(/[A-Z]/, 'Include at least one uppercase letter.')
  .regex(/[a-z]/, 'Include at least one lowercase letter.')
  .regex(/[0-9]/, 'Include at least one number.');

export const profileDetailsSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export const ownerOnboardingSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required.').max(150),
  businessEmail: z.string().trim().email('Enter a valid business email.'),
  businessPhone: z.string().trim().min(7, 'Enter a valid business phone.').max(20),
  taxId: z.string().trim().max(50).optional().or(z.literal('')),
  description: z.string().trim().max(1500).optional().or(z.literal('')),
  street: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().max(100).optional().or(z.literal('')),
  state: z.string().trim().max(100).optional().or(z.literal('')),
  country: z.string().trim().max(100).optional().or(z.literal('India')),
  postalCode: z.string().trim().max(20).optional().or(z.literal('')),
});
