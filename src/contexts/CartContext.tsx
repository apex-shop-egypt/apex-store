import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { DEV_SAMPLE_COUPONS } from '@/data/devFixtures';
import { fetchCheckoutQuoteFromApi, isBackendApiConfigured } from '@/services/cloudflare/ordersApi';
import { getFirebaseClients } from '@/services/firebase/client';
import type { CartEntry } from '@/types/cart';
import type { ShippingZone } from '@/types/domain';
import { BENI_SUEF_GOVERNORATE, resolveShippingFeeEgp } from '@/utils/shipping';

interface CartContextValue {
  items: CartEntry[];
  itemCount: number;
  subtotalEgp: number;
  offerSavingsEgp: number;
  couponCode: string | null;
  couponDiscountEgp: number;
  selectedGovernorate: string;
  selectedShippingZone: ShippingZone;
  setShippingDestination: (governorate: string, zone?: ShippingZone) => void;
  shippingFeeEgp: number;
  totalEgp: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addProduct: (productId: string, quantity?: number) => void;
  addOfferBundle: (offerId: string, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyCouponPreview: (rawCode: string) => { ok: boolean; messageAr: string };
  applyCouponAsync: (rawCode: string) => Promise<{ ok: boolean; messageAr: string }>;
  clearCoupon: () => void;
}

const STORAGE_KEY = 'apex_store_cart_v1';
const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadStoredCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CartEntry[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, offers, settings } = useStoreCatalog();
  const [items, setItems] = useState<CartEntry[]>(loadStoredCart);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [serverCouponDiscountEgp, setServerCouponDiscountEgp] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedGovernorate, setSelectedGovernorate] = useState<string>('القاهرة');
  const [selectedShippingZone, setSelectedShippingZone] = useState<ShippingZone>('OTHER');

  const setShippingDestination = useCallback((governorate: string, zone?: ShippingZone) => {
    setSelectedGovernorate(governorate);
    if (governorate === BENI_SUEF_GOVERNORATE) {
      setSelectedShippingZone(zone === 'BENI_SUEF_EAST' ? 'BENI_SUEF_EAST' : 'BENI_SUEF_WEST');
    } else {
      setSelectedShippingZone('OTHER');
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addProduct = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((p) => p.productId === productId && p.isActive);
      if (!product || product.stockQuantity <= 0) return;

      const key = `PRODUCT:${product.productId}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(product.stockQuantity, existing.quantity + quantity);
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            key,
            kind: 'PRODUCT',
            refId: product.productId,
            slug: product.slug,
            titleAr: product.nameAr,
            unitLabelAr: product.unitLabelAr,
            imageUrl: product.images[0]?.url ?? '',
            unitOriginalPriceEgp: product.originalPriceEgp,
            unitFinalPriceEgp: product.priceEgp,
            quantity: Math.min(product.stockQuantity, Math.max(1, quantity)),
            maxStock: product.stockQuantity,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    [products],
  );

  const addOfferBundle = useCallback(
    (offerId: string, quantity = 1) => {
      const offer = offers.find((o) => o.offerId === offerId && o.isActive);
      if (!offer) return;

      const maxBundleStock = offer.bundleItems.reduce((minAcc, bi) => {
        const prod = products.find((p) => p.productId === bi.productId);
        const possible = prod ? Math.floor(prod.stockQuantity / bi.quantity) : 0;
        return Math.min(minAcc, possible);
      }, Infinity);

      if (!Number.isFinite(maxBundleStock) || maxBundleStock <= 0) return;

      const key = `BUNDLE:${offer.offerId}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(maxBundleStock, existing.quantity + quantity);
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            key,
            kind: 'BUNDLE',
            refId: offer.offerId,
            slug: offer.slug,
            titleAr: offer.titleAr,
            unitLabelAr: offer.unitLabelAr,
            imageUrl: offer.imageUrl,
            unitOriginalPriceEgp: offer.originalPriceEgp,
            unitFinalPriceEgp: offer.discountedPriceEgp,
            quantity: Math.min(maxBundleStock, Math.max(1, quantity)),
            maxStock: maxBundleStock,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    [offers, products],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.maxStock, quantity) } : i)),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
  }, []);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotalEgp = useMemo(
    () => items.reduce((sum, i) => sum + i.unitFinalPriceEgp * i.quantity, 0),
    [items],
  );
  const offerSavingsEgp = useMemo(
    () =>
      items.reduce(
        (sum, i) => sum + Math.max(0, i.unitOriginalPriceEgp - i.unitFinalPriceEgp) * i.quantity,
        0,
      ),
    [items],
  );

  const couponDiscountEgp = useMemo(() => {
    if (!couponCode) return 0;
    if (serverCouponDiscountEgp !== null) return serverCouponDiscountEgp;
    const rule = DEV_SAMPLE_COUPONS[couponCode];
    if (!rule || subtotalEgp < rule.minOrderEgp) return 0;
    if (rule.type === 'PERCENTAGE') {
      return Math.round((subtotalEgp * rule.value) / 100);
    }
    return Math.min(subtotalEgp, rule.value);
  }, [couponCode, serverCouponDiscountEgp, subtotalEgp]);

  const shippingFeeEgp =
    items.length > 0
      ? resolveShippingFeeEgp({
          governorate: selectedGovernorate,
          shippingZone: selectedShippingZone,
          shippingZones: settings.shippingZones,
          fallbackShippingFeeEgp: settings.shippingFeeEgp,
        })
      : 0;

  useEffect(() => {
    if (items.length === 0) {
      setCouponCode(null);
      setServerCouponDiscountEgp(null);
      return;
    }
    if (!couponCode || !isBackendApiConfigured()) return;
    const { auth } = getFirebaseClients();
    if (!auth.currentUser) return;

    let cancelled = false;
    void fetchCheckoutQuoteFromApi({
      lines: items.map((i) => ({ kind: i.kind, refId: i.refId, quantity: i.quantity })),
      couponCode,
      governorate: selectedGovernorate,
      shippingZone: selectedShippingZone,
    })
      .then((quote) => {
        if (!cancelled) {
          setServerCouponDiscountEgp(quote.couponDiscountEgp);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCouponCode(null);
          setServerCouponDiscountEgp(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [items, couponCode, selectedGovernorate, selectedShippingZone]);

  const totalEgp = Math.max(0, subtotalEgp - couponDiscountEgp + shippingFeeEgp);

  const applyCouponPreview = useCallback(
    (rawCode: string): { ok: boolean; messageAr: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, messageAr: 'يرجى إدخال كود الخصم أولاً.' };
      }
      const rule = DEV_SAMPLE_COUPONS[normalized];
      if (!rule) {
        return {
          ok: false,
          messageAr: 'الكود غير صالح حالياً (سيتم التحقق الفوري من الخادم في المرحلة 4).',
        };
      }
      if (subtotalEgp < rule.minOrderEgp) {
        return {
          ok: false,
          messageAr: `الحد الأدنى لتفعيل هذا الكوبون هو ${rule.minOrderEgp} ج.م.`,
        };
      }
      setCouponCode(normalized);
      setServerCouponDiscountEgp(null);
      return {
        ok: true,
        messageAr: `تم تطبيق معاينة الكوبون ${normalized} (يُتحقق منه نهائياً عبر الخادم).`,
      };
    },
    [subtotalEgp],
  );

  const applyCouponAsync = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; messageAr: string }> => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, messageAr: 'يرجى إدخال كود الخصم أولاً.' };
      }
      if (!isBackendApiConfigured()) {
        return applyCouponPreview(normalized);
      }
      const { auth } = getFirebaseClients();
      if (!auth.currentUser) {
        return {
          ok: false,
          messageAr: 'يرجى تسجيل الدخول أولاً للتحقق من صلاحية الكوبون عبر الخادم.',
        };
      }
      try {
        const quote = await fetchCheckoutQuoteFromApi({
          lines: items.map((i) => ({ kind: i.kind, refId: i.refId, quantity: i.quantity })),
          couponCode: normalized,
          governorate: selectedGovernorate,
          shippingZone: selectedShippingZone,
        });
        setCouponCode(quote.couponCode ?? normalized);
        setServerCouponDiscountEgp(quote.couponDiscountEgp);
        return {
          ok: true,
          messageAr: `تم تفعيل الكوبون ${normalized} بخصم معتمد ${quote.couponDiscountEgp} ج.م.`,
        };
      } catch (err) {
        return {
          ok: false,
          messageAr: err instanceof Error ? err.message : 'الكوبون غير صالح أو منتهي الصلاحية.',
        };
      }
    },
    [applyCouponPreview, items, selectedGovernorate, selectedShippingZone],
  );

  const clearCoupon = useCallback(() => {
    setCouponCode(null);
    setServerCouponDiscountEgp(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotalEgp,
      offerSavingsEgp,
      couponCode,
      couponDiscountEgp,
      selectedGovernorate,
      selectedShippingZone,
      setShippingDestination,
      shippingFeeEgp,
      totalEgp,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addProduct,
      addOfferBundle,
      updateQuantity,
      removeItem,
      clearCart,
      applyCouponPreview,
      applyCouponAsync,
      clearCoupon,
    }),
    [
      items,
      itemCount,
      subtotalEgp,
      offerSavingsEgp,
      couponCode,
      couponDiscountEgp,
      selectedGovernorate,
      selectedShippingZone,
      setShippingDestination,
      shippingFeeEgp,
      totalEgp,
      isDrawerOpen,
      addProduct,
      addOfferBundle,
      updateQuantity,
      removeItem,
      clearCart,
      applyCouponPreview,
      applyCouponAsync,
      clearCoupon,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
