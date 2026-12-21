import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, resetPasswordSchema } from '../src/validations/authSchemas.js';

describe('authSchemas', () => {
  it('accepts valid login credentials', () => {
    const res = loginSchema.safeParse({ email: 'user@example.com', password: 'secret' });
    expect(res.success).toBe(true);
  });

  it('requires businessName when registering as owner', () => {
    const res = registerSchema.safeParse({
      name: 'Owner Name',
      email: 'owner@example.com',
      role: 'owner',
      password: 'Password123',
      confirmPassword: 'Password123',
      businessName: '',
    });
    expect(res.success).toBe(false);
    expect(res.error.issues.some((i) => i.path.includes('businessName'))).toBe(true);
  });

  it('rejects mismatched password confirmation on reset', () => {
    const res = resetPasswordSchema.safeParse({
      newPassword: 'Password123',
      confirmPassword: 'Password456',
    });
    expect(res.success).toBe(false);
  });
});
