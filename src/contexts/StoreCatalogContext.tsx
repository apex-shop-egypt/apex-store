import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEV_CATEGORIES, DEV_OFFERS, DEV_PRODUCTS, DEV_STORE_SETTINGS } from '@/data/devFixtures';
import { isFirebaseConfigured } from '@/services/firebase/config';
import { fetchLiveStorefrontCatalog } from '@/services/firestore/storefrontDataService';
import type { Category, Offer, Product, StorePublicSettings } from '@/types/domain';

interface StoreCatalogContextValue {
  isLiveCatalog: boolean;
  isLoading: boolean;
  errorAr: string | null;
  categories: Category[];
  products: Product[];
  offers: Offer[];
  settings: StorePublicSettings;
  refreshCatalog: () => Promise<void>;
}

const StoreCatalogContext = createContext<StoreCatalogContextValue | undefined>(undefined);

export function StoreCatalogProvider({ children }: { children: ReactNode }) {
  const isLiveCatalog = isFirebaseConfigured();

  const [isLoading, setIsLoading] = useState<boolean>(isLiveCatalog);
  const [errorAr, setErrorAr] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>(isLiveCatalog ? [] : DEV_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(isLiveCatalog ? [] : DEV_PRODUCTS);
  const [offers, setOffers] = useState<Offer[]>(isLiveCatalog ? [] : DEV_OFFERS);
  const [settings, setSettings] = useState<StorePublicSettings>(DEV_STORE_SETTINGS);

  const refreshCatalog = useCallback(async () => {
    if (!isLiveCatalog) return;
    setIsLoading(true);
    setErrorAr(null);
    try {
      const live = await fetchLiveStorefrontCatalog();
      setCategories(live.categories);
      setProducts(live.products);
      setOffers(live.offers);
      setSettings(live.settings);
    } catch {
      setErrorAr('تعذر تحميل بيانات المتجر من قاعدة البيانات حالياً.');
    } finally {
      setIsLoading(false);
    }
  }, [isLiveCatalog]);

  useEffect(() => {
    if (isLiveCatalog) {
      void refreshCatalog();
    }
  }, [isLiveCatalog, refreshCatalog]);

  const value = useMemo<StoreCatalogContextValue>(
    () => ({
      isLiveCatalog,
      isLoading,
      errorAr,
      categories,
      products,
      offers,
      settings,
      refreshCatalog,
    }),
    [isLiveCatalog, isLoading, errorAr, categories, products, offers, settings, refreshCatalog],
  );

  return <StoreCatalogContext.Provider value={value}>{children}</StoreCatalogContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStoreCatalog(): StoreCatalogContextValue {
  const ctx = useContext(StoreCatalogContext);
  if (!ctx) throw new Error('useStoreCatalog must be used inside StoreCatalogProvider');
  return ctx;
}
