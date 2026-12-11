export interface CartEntry {
  key: string;
  kind: 'PRODUCT' | 'BUNDLE';
  refId: string;
  slug: string;
  titleAr: string;
  unitLabelAr: string;
  imageUrl: string;
  unitOriginalPriceEgp: number;
  unitFinalPriceEgp: number;
  quantity: number;
  maxStock: number;
}
