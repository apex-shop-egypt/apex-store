const EGYPT_MOBILE_REGEX = /^01[0125]\d{8}$/;

export const ALLOWED_PROOF_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function normalizeEgyptianPhone(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '').trim();

  if (cleaned.startsWith('+20') && cleaned.length === 13) {
    return `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith('20') && cleaned.length === 12) {
    return `0${cleaned.slice(2)}`;
  }

  return cleaned;
}

export function isValidEgyptianPhone(rawPhone: string): boolean {
  return EGYPT_MOBILE_REGEX.test(normalizeEgyptianPhone(rawPhone));
}

export function validatePaymentProofFile(
  file: Pick<File, 'type' | 'size' | 'name'>,
): { valid: true } | { valid: false; errorAr: string } {
  if (!ALLOWED_PROOF_MIME_TYPES.includes(file.type as (typeof ALLOWED_PROOF_MIME_TYPES)[number])) {
    return {
      valid: false,
      errorAr: 'صيغة الصورة غير مدعومة. يرجى رفع صورة بصيغة JPG أو PNG أو WEBP.',
    };
  }

  if (file.size <= 0 || file.size > MAX_PROOF_SIZE_BYTES) {
    return {
      valid: false,
      errorAr: 'حجم صورة إثبات الدفع يجب ألا يتجاوز 5 ميجابايت.',
    };
  }

  return { valid: true };
}
