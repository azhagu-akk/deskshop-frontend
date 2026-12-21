import { describe, expect, it } from 'vitest';
import { formatCurrency } from '../src/utils/format.js';

describe('formatCurrency', () => {
  it('formats INR amounts properly', () => {
    expect(formatCurrency(1500, 'INR')).toContain('1,500');
  });

  it('handles null safely', () => {
    expect(formatCurrency(null)).toBe('—');
  });
});
