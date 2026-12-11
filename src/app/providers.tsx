import type { ReactNode } from 'react';
import { AuthPreviewProvider } from '@/contexts/AuthPreviewContext';
import { CartProvider } from '@/contexts/CartContext';
import { I18nProvider } from '@/contexts/I18nContext';
import { StoreCatalogProvider } from '@/contexts/StoreCatalogContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <I18nProvider initialLocale="ar">
      <StoreCatalogProvider>
        <AuthPreviewProvider>
          <CartProvider>{children}</CartProvider>
        </AuthPreviewProvider>
      </StoreCatalogProvider>
    </I18nProvider>
  );
}
