import { describe, expect, it } from 'vitest';
import {
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
  validatePaymentProofFile,
} from '@/utils/validation';

describe('Egyptian phone & payment proof validation', () => {
  it('validates owner payment numbers and standard Egyptian prefixes', () => {
    expect(isValidEgyptianPhone('01023008628')).toBe(true);
    expect(isValidEgyptianPhone('01094833047')).toBe(true);
    expect(isValidEgyptianPhone('+20 102 300 8628')).toBe(true);
    expect(normalizeEgyptianPhone('201094833047')).toBe('01094833047');
    expect(isValidEgyptianPhone('0501234567')).toBe(false);
  });

  it('validates payment proof image format and 5MB cap', () => {
    expect(
      validatePaymentProofFile({ name: 'receipt.jpg', type: 'image/jpeg', size: 1024 * 500 }).valid,
    ).toBe(true);
    expect(
      validatePaymentProofFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }).valid,
    ).toBe(false);
    expect(
      validatePaymentProofFile({ name: 'huge.png', type: 'image/png', size: 6 * 1024 * 1024 })
        .valid,
    ).toBe(false);
  });
});
