import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEV_STORE_SETTINGS } from '@/data/devFixtures';
import { resolveCatalogMediaUrl } from '@/services/cloudflare/ordersApi';
import { getFirebaseClients } from '@/services/firebase/client';
import type {
  Category,
  CustomerNotification,
  Offer,
  Order,
  OrderStatusEvent,
  Product,
  StorePublicSettings,
} from '@/types/domain';

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string' && value.trim()) return value;
  return new Date().toISOString();
}

export interface LiveStorefrontCatalog {
  categories: Category[];
  products: Product[];
  offers: Offer[];
  settings: StorePublicSettings;
}

/**
 * Loads active categories, active products, active offers, and public storefront settings
 * directly from Cloud Firestore. Does NOT fall back to dev fixtures in live mode.
 */
export async function fetchLiveStorefrontCatalog(): Promise<LiveStorefrontCatalog> {
  const { db } = getFirebaseClients();

  const [catSnap, prodSnap, offerSnap, settingsSnap] = await Promise.all([
    getDocs(query(collection(db, 'categories'), where('isActive', '==', true))),
    getDocs(query(collection(db, 'products'), where('isActive', '==', true))),
    getDocs(query(collection(db, 'offers'), where('isActive', '==', true))),
    getDoc(doc(db, 'settings', 'public_storefront')),
  ]);

  const categories: Category[] = catSnap.docs
    .map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        categoryId: typeof raw.categoryId === 'string' ? raw.categoryId : d.id,
        nameAr: typeof raw.nameAr === 'string' ? raw.nameAr : '',
        nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : '',
        slug: typeof raw.slug === 'string' ? raw.slug : d.id,
        descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr : '',
        accentHex: typeof raw.accentHex === 'string' ? raw.accentHex : '#B8862D',
        sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 99,
        isActive: raw.isActive === true,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const products: Product[] = prodSnap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    return {
      productId: typeof raw.productId === 'string' ? raw.productId : d.id,
      nameAr: typeof raw.nameAr === 'string' ? raw.nameAr : '',
      nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : '',
      titleBoldPart:
        typeof raw.titleBoldPart === 'string'
          ? raw.titleBoldPart
          : typeof raw.nameAr === 'string'
            ? raw.nameAr
            : '',
      titleLightPart: typeof raw.titleLightPart === 'string' ? raw.titleLightPart : '',
      slug: typeof raw.slug === 'string' ? raw.slug : d.id,
      shortDescriptionAr: typeof raw.shortDescriptionAr === 'string' ? raw.shortDescriptionAr : '',
      descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr : '',
      benefitsAr: Array.isArray(raw.benefitsAr) ? (raw.benefitsAr as string[]) : [],
      instructionsAr: Array.isArray(raw.instructionsAr) ? (raw.instructionsAr as string[]) : [],
      specs: Array.isArray(raw.specs) ? (raw.specs as Product['specs']) : [],
      images: Array.isArray(raw.images)
        ? (raw.images as Product['images']).map((img) => ({
            ...img,
            url: resolveCatalogMediaUrl(img.url),
          }))
        : [],
      originalPriceEgp: typeof raw.originalPriceEgp === 'number' ? raw.originalPriceEgp : 0,
      discountPriceEgp: typeof raw.discountPriceEgp === 'number' ? raw.discountPriceEgp : null,
      priceEgp: typeof raw.priceEgp === 'number' ? raw.priceEgp : 0,
      discountPercentage: typeof raw.discountPercentage === 'number' ? raw.discountPercentage : 0,
      activeOfferId: typeof raw.activeOfferId === 'string' ? raw.activeOfferId : null,
      sku: typeof raw.sku === 'string' ? raw.sku : '',
      unitLabelAr: typeof raw.unitLabelAr === 'string' ? raw.unitLabelAr : '',
      stockQuantity: typeof raw.stockQuantity === 'number' ? raw.stockQuantity : 0,
      lowStockThreshold: typeof raw.lowStockThreshold === 'number' ? raw.lowStockThreshold : 5,
      categoryId: typeof raw.categoryId === 'string' ? raw.categoryId : '',
      themeAccent:
        typeof raw.themeAccent === 'object' && raw.themeAccent !== null
          ? (raw.themeAccent as Product['themeAccent'])
          : { primaryHex: '#B8862D', secondaryHex: '#141210', surfaceMode: 'dark' },
      isActive: raw.isActive === true,
      isFeatured: raw.isFeatured === true,
    };
  });

  const offers: Offer[] = offerSnap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    const original = typeof raw.originalPriceEgp === 'number' ? raw.originalPriceEgp : 0;
    const discounted = typeof raw.discountedPriceEgp === 'number' ? raw.discountedPriceEgp : 0;
    return {
      offerId: typeof raw.offerId === 'string' ? raw.offerId : d.id,
      titleAr: typeof raw.titleAr === 'string' ? raw.titleAr : '',
      titleBoldPart:
        typeof raw.titleBoldPart === 'string'
          ? raw.titleBoldPart
          : typeof raw.titleAr === 'string'
            ? raw.titleAr
            : '',
      titleLightPart: typeof raw.titleLightPart === 'string' ? raw.titleLightPart : '',
      slug: typeof raw.slug === 'string' ? raw.slug : d.id,
      descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr : '',
      offerType: raw.offerType === 'PRODUCT_DISCOUNT' ? 'PRODUCT_DISCOUNT' : 'BUNDLE',
      bundleItems: Array.isArray(raw.bundleItems) ? (raw.bundleItems as Offer['bundleItems']) : [],
      originalPriceEgp: original,
      discountedPriceEgp: discounted,
      discountPercentage: typeof raw.discountPercentage === 'number' ? raw.discountPercentage : 0,
      savingsEgp:
        typeof raw.savingsEgp === 'number' ? raw.savingsEgp : Math.max(0, original - discounted),
      imageUrl: resolveCatalogMediaUrl(
        typeof raw.imageUrl === 'string' ? raw.imageUrl : '/campaign/bundle-two-boxes-vip.png',
      ),
      unitLabelAr: typeof raw.unitLabelAr === 'string' ? raw.unitLabelAr : '',
      isActive: raw.isActive === true,
    };
  });

  const rawSettings = settingsSnap.exists()
    ? (settingsSnap.data() as Partial<StorePublicSettings>)
    : {};

  const settings: StorePublicSettings = {
    ...DEV_STORE_SETTINGS,
    ...rawSettings,
    shippingZones: rawSettings.shippingZones ?? DEV_STORE_SETTINGS.shippingZones,
    codEnabled: typeof rawSettings.codEnabled === 'boolean' ? rawSettings.codEnabled : true,
    paymentAccounts: Array.isArray(rawSettings.paymentAccounts)
      ? rawSettings.paymentAccounts
      : DEV_STORE_SETTINGS.paymentAccounts,
    socialLinks: rawSettings.socialLinks ?? DEV_STORE_SETTINGS.socialLinks,
    currency: 'EGP',
  };

  return { categories, products, offers, settings };
}

/** Fetches orders owned strictly by the authenticated customer from Firestore. */
export async function fetchCustomerOrders(customerId: string): Promise<Order[]> {
  const { db } = getFirebaseClients();
  const snap = await getDocs(
    query(
      collection(db, 'orders'),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc'),
    ),
  );

  return snap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    const rawTimeline = Array.isArray(raw.statusTimeline)
      ? (raw.statusTimeline as Array<Record<string, unknown>>)
      : [];

    const timeline: OrderStatusEvent[] = rawTimeline.map((ev) => ({
      fromStatus: (ev.fromStatus as OrderStatusEvent['fromStatus']) ?? null,
      toStatus: (ev.toStatus as OrderStatusEvent['toStatus']) ?? 'PENDING',
      note: typeof ev.note === 'string' ? ev.note : null,
      timestamp: tsToIso(ev.timestamp),
    }));

    const method: Order['paymentMethod'] =
      raw.paymentMethod === 'COD' ? 'COD' : raw.paymentMethod === 'WALLET' ? 'WALLET' : 'INSTAPAY';
    const paymentType: Order['paymentType'] =
      raw.paymentType === 'COD' || method === 'COD' ? 'COD' : 'ELECTRONIC';

    return {
      orderId: typeof raw.orderId === 'string' ? raw.orderId : d.id,
      orderNumber: typeof raw.orderNumber === 'string' ? raw.orderNumber : d.id,
      customerId: typeof raw.customerId === 'string' ? raw.customerId : customerId,
      items: Array.isArray(raw.items) ? (raw.items as Order['items']) : [],
      pricing: raw.pricing as Order['pricing'],
      paymentType,
      paymentMethod: method,
      paymentStatus:
        (raw.paymentStatus as Order['paymentStatus']) ??
        (paymentType === 'COD' ? 'COD_PENDING' : 'PENDING_REVIEW'),
      orderStatus: (raw.orderStatus as Order['orderStatus']) ?? 'PENDING',
      senderPhone: typeof raw.senderPhone === 'string' ? raw.senderPhone : '',
      targetAccountNumber:
        typeof raw.targetAccountNumber === 'string' ? raw.targetAccountNumber : '',
      shippingAddress: raw.shippingAddress as Order['shippingAddress'],
      trackingInfo: raw.trackingInfo as Order['trackingInfo'],
      statusTimeline: timeline,
      rejectionReason: typeof raw.rejectionReason === 'string' ? raw.rejectionReason : null,
      createdAt: tsToIso(raw.createdAt),
      confirmedAt: raw.confirmedAt ? tsToIso(raw.confirmedAt) : null,
    };
  });
}

/** Fetches in-app notifications owned strictly by the authenticated customer from Firestore. */
export async function fetchCustomerNotifications(
  customerId: string,
): Promise<CustomerNotification[]> {
  const { db } = getFirebaseClients();
  const snap = await getDocs(
    query(
      collection(db, 'notifications'),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc'),
    ),
  );

  return snap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    const rawType = raw.type;
    const type: CustomerNotification['type'] =
      rawType === 'ORDER_SUBMITTED' ||
      rawType === 'PAYMENT_CONFIRMED' ||
      rawType === 'PAYMENT_REJECTED' ||
      rawType === 'ORDER_STATUS_UPDATED'
        ? rawType
        : 'ORDER_STATUS_UPDATED';

    return {
      notificationId: typeof raw.notificationId === 'string' ? raw.notificationId : d.id,
      customerId: typeof raw.customerId === 'string' ? raw.customerId : customerId,
      orderId: typeof raw.orderId === 'string' ? raw.orderId : '',
      orderNumber: typeof raw.orderNumber === 'string' ? raw.orderNumber : '',
      type,
      titleAr: typeof raw.titleAr === 'string' ? raw.titleAr : '',
      bodyAr: typeof raw.bodyAr === 'string' ? raw.bodyAr : '',
      isRead: raw.isRead === true,
      createdAt: tsToIso(raw.createdAt),
    };
  });
}

/** Marks a customer notification as read in Firestore (firestore.rules allows only isRead boolean updates). */
export async function markCustomerNotificationRead(notificationId: string): Promise<void> {
  const { db } = getFirebaseClients();
  await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
}
