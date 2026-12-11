import { describe, expect, it } from 'vitest';
import { calculateDiscountPercentage, formatEgp } from '@/utils/currency';

describe('Egyptian currency formatting', () => {
  it('formats EGP prices without USD or SAR', () => {
    expect(formatEgp(400)).toBe('400 ج.م');
    expect(formatEgp(600)).toBe('600 ج.م');
    expect(formatEgp(250)).toBe('250 ج.م');
    expect(formatEgp(1250)).toBe('1,250 ج.م');
    expect(formatEgp(400)).not.toMatch(/USD|SAR|\$/);
  });

  it('computes discount percentages accurately', () => {
    expect(calculateDiscountPercentage(800, 600)).toBe(25);
    expect(calculateDiscountPercentage(400, null)).toBe(0);
  });
});
