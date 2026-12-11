/**
 * Formats prices strictly in Egyptian Pounds (EGP / ج.م).
 */
export function formatEgp(amount: number, options: { showDecimals?: boolean } = {}): string {
  if (!Number.isFinite(amount) || amount < 0) {
    return '0 ج.م';
  }

  const { showDecimals = false } = options;
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(showDecimals ? amount : Math.round(amount));

  return `${formattedNumber} ج.م`;
}

export function calculateDiscountPercentage(
  originalPrice: number,
  discountedPrice: number | null | undefined,
): number {
  if (
    !Number.isFinite(originalPrice) ||
    originalPrice <= 0 ||
    discountedPrice === null ||
    discountedPrice === undefined ||
    !Number.isFinite(discountedPrice) ||
    discountedPrice >= originalPrice ||
    discountedPrice < 0
  ) {
    return 0;
  }

  return Math.min(99, Math.round(((originalPrice - discountedPrice) / originalPrice) * 100));
}
