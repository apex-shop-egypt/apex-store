import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { I18nState, SupportedLocale, TextDirection } from '@/types/i18n';

const I18nContext = createContext<I18nState | undefined>(undefined);

export function I18nProvider({
  children,
  initialLocale = 'ar',
}: {
  children: ReactNode;
  initialLocale?: SupportedLocale;
}) {
  const [locale, setLocale] = useState<SupportedLocale>(initialLocale);
  const dir: TextDirection = locale === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const value = useMemo<I18nState>(() => ({ locale, dir, setLocale }), [locale, dir]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nState {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
