import type { PaymentMethod, PaymentType, ShippingZone, ShippingZonesConfig } from '@/types/domain';

export const BENI_SUEF_GOVERNORATE = 'بني سويف';

export const DEFAULT_SHIPPING_ZONES: ShippingZonesConfig = {
  beniSuefWestEgp: 30,
  beniSuefEastEgp: 55,
  otherGovernoratesEgp: 80,
};

export function resolveShippingFeeEgp(params: {
  governorate?: string;
  shippingZone?: ShippingZone;
  shippingZones?: ShippingZonesConfig;
  fallbackShippingFeeEgp?: number;
}): number {
  const zones = params.shippingZones ?? DEFAULT_SHIPPING_ZONES;
  const gov = (params.governorate ?? '').trim();

  if (gov === BENI_SUEF_GOVERNORATE) {
    if (params.shippingZone === 'BENI_SUEF_WEST') return zones.beniSuefWestEgp;
    if (params.shippingZone === 'BENI_SUEF_EAST') return zones.beniSuefEastEgp;
    return zones.beniSuefWestEgp;
  }

  return zones.otherGovernoratesEgp ?? params.fallbackShippingFeeEgp ?? 80;
}

export function getShippingZoneLabelAr(governorate?: string, shippingZone?: ShippingZone): string {
  if ((governorate ?? '').trim() === BENI_SUEF_GOVERNORATE) {
    if (shippingZone === 'BENI_SUEF_WEST') return 'بني سويف غرب (30 ج.م)';
    if (shippingZone === 'BENI_SUEF_EAST') return 'بني سويف شرق (55 ج.م)';
    return 'بني سويف (اختر شرق أو غرب)';
  }
  return governorate ? `${governorate} (محافظات أخرى — 80 ج.م)` : 'محافظات أخرى (80 ج.م)';
}

export function getPaymentTypeLabelAr(method: PaymentMethod, paymentType?: PaymentType): string {
  if (method === 'COD' || paymentType === 'COD') {
    return 'دفع عند الاستلام';
  }
  return 'دفع إلكتروني';
}

export function getPaymentMethodLabelAr(method: PaymentMethod): string {
  if (method === 'INSTAPAY') return 'إنستا باي (InstaPay)';
  if (method === 'WALLET') return 'محفظة إلكترونية';
  return 'الدفع عند الاستلام (كاش للمندوب)';
}
