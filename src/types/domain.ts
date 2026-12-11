export type PaymentType = 'ELECTRONIC' | 'COD';

export type PaymentMethod = 'WALLET' | 'INSTAPAY' | 'COD';

export type PaymentStatus =
  'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED' | 'COD_PENDING' | 'COD_COLLECTED';

export type ShippingZone = 'BENI_SUEF_WEST' | 'BENI_SUEF_EAST' | 'OTHER';

export interface ShippingZonesConfig {
  beniSuefWestEgp: number;
  beniSuefEastEgp: number;
  otherGovernoratesEgp: number;
}

export type OrderStatus =
  'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'REJECTED' | 'CANCELLED';

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  governorate: string;
  shippingZone?: ShippingZone;
  city: string;
  streetAddress: string;
  landmark?: string;
  isDefault: boolean;
}

export interface CustomerUser {
  uid: string;
  name: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  createdAt: string;
  savedAddresses: SavedAddress[];
}

export interface Category {
  categoryId: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr: string;
  accentHex: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  fileId: string;
  url: string;
  altAr: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductSpecRow {
  keyLabel: string;
  valueText: string;
}

export interface Product {
  productId: string;
  nameAr: string;
  nameEn: string;
  titleBoldPart: string;
  titleLightPart: string;
  slug: string;
  shortDescriptionAr: string;
  descriptionAr: string;
  benefitsAr: string[];
  instructionsAr: string[];
  specs: ProductSpecRow[];
  images: ProductImage[];
  originalPriceEgp: number;
  discountPriceEgp: number | null;
  priceEgp: number;
  discountPercentage: number;
  activeOfferId: string | null;
  sku: string;
  unitLabelAr: string;
  stockQuantity: number;
  lowStockThreshold: number;
  categoryId: string;
  themeAccent: {
    primaryHex: string;
    secondaryHex: string;
    surfaceMode: 'dark' | 'light';
  };
  isActive: boolean;
  isFeatured: boolean;
}

export interface Offer {
  offerId: string;
  titleAr: string;
  titleBoldPart: string;
  titleLightPart: string;
  slug: string;
  descriptionAr: string;
  offerType: 'BUNDLE' | 'PRODUCT_DISCOUNT';
  bundleItems: Array<{ productId: string; quantity: number }>;
  originalPriceEgp: number;
  discountedPriceEgp: number;
  discountPercentage: number;
  savingsEgp: number;
  imageUrl: string;
  unitLabelAr: string;
  isActive: boolean;
}

export interface PaymentAccountConfig {
  id: string;
  number: string;
  recipientName: string;
  supportsWallet: boolean;
  supportsInstaPay: boolean;
  instructionsAr: string;
  isActive: boolean;
}

export interface OrderStatusEvent {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  timestamp: string;
}

export interface OrderItem {
  kind: 'PRODUCT' | 'BUNDLE';
  refId: string;
  titleAr: string;
  unitOriginalPriceEgp: number;
  unitFinalPriceEgp: number;
  quantity: number;
  lineTotalEgp: number;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  customerId: string;
  items: OrderItem[];
  pricing: {
    subtotalEgp: number;
    offerSavingsEgp: number;
    couponCode: string | null;
    couponDiscountEgp: number;
    shippingFeeEgp: number;
    totalEgp: number;
  };
  paymentType?: PaymentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  senderPhone: string;
  targetAccountNumber: string;
  shippingAddress: Omit<SavedAddress, 'id' | 'label' | 'isDefault'>;
  trackingInfo: {
    carrier: string | null;
    trackingNumber: string | null;
    estimatedDeliveryDays: string;
  };
  statusTimeline: OrderStatusEvent[];
  rejectionReason: string | null;
  createdAt: string;
  confirmedAt: string | null;
}

export type NotificationType =
  'ORDER_SUBMITTED' | 'PAYMENT_CONFIRMED' | 'PAYMENT_REJECTED' | 'ORDER_STATUS_UPDATED';

export interface CustomerNotification {
  notificationId: string;
  customerId: string;
  orderId: string;
  orderNumber: string;
  type: NotificationType;
  titleAr: string;
  bodyAr: string;
  isRead: boolean;
  createdAt: string;
}

export interface StorePublicSettings {
  storeName: string;
  taglineAr: string;
  aboutShortAr: string;
  aboutFullAr: string;
  contactEmail: string;
  contactPhone: string | null;
  whatsappNumber: string | null;
  shippingFeeEgp: number;
  shippingZones?: ShippingZonesConfig;
  codEnabled?: boolean;
  estimatedDeliveryAr: string;
  returnPolicySummaryAr: string;
  currency: 'EGP';
  paymentAccounts: PaymentAccountConfig[];
  socialLinks: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
  };
}
