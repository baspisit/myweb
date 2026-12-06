import { createContext } from 'react';
import type { Locale, LocalizedText } from '@/types/localization';

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  localize: (text: LocalizedText) => string;
  t: (key: string, fallback?: string) => string;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);
