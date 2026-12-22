import { z } from 'zod';

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password cannot exceed 72 characters.')
  .regex(/[A-Z]/, 'Include at least one uppercase letter.')
  .regex(/[a-z]/, 'Include at least one lowercase letter.')
  .regex(/[0-9]/, 'Include at least one number.');

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
    email: z.string().trim().email('Enter a valid email address.'),
    phone: z.string().trim().max(20).optional().or(z.literal('')),
    role: z.enum(['user', 'owner']).default('user'),
    password: passwordRule,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    businessName: z.string().trim().max(150).optional().or(z.literal('')),
    businessEmail: z
      .string()
      .trim()
      .email('Enter a valid business email address.')
      .optional()
      .or(z.literal('')),
    businessPhone: z.string().trim().max(20).optional().or(z.literal('')),
    city: z.string().trim().max(100).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      });
    }
    if (data.role === 'owner' && (!data.businessName || data.businessName.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['businessName'],
        message: 'Business name is required for space owners.',
      });
    }
    if (data.role === 'owner' && !data.businessEmail?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['businessEmail'],
        message: 'Business email is required for space owners.',
      });
    }
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordRule,
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });
