export type SupportedLocale = 'ar' | 'en';
export type TextDirection = 'rtl' | 'ltr';

export interface I18nState {
  locale: SupportedLocale;
  dir: TextDirection;
  setLocale: (locale: SupportedLocale) => void;
}
