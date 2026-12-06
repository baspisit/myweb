import { useCallback, useEffect, useMemo, type PropsWithChildren } from 'react';
import enTranslations from '@/data/translations/en.json';
import thTranslations from '@/data/translations/th.json';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { localize as localizeText, translate } from '@/lib/localization';
import type { Locale, LocalizedText, TranslationTree } from '@/types/localization';
import { LocaleContext } from './LocaleContext';

const LOCALE_STORAGE_KEY = 'ps-chemlab-locale';

const TRANSLATIONS: Record<Locale, TranslationTree> = {
  en: enTranslations as TranslationTree,
  th: thTranslations as TranslationTree,
};

function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'th';
}

export function LocaleProvider({ children }: PropsWithChildren) {
  const [locale, setLocale] = useLocalStorage<Locale>(LOCALE_STORAGE_KEY, 'en', isLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const localize = useCallback(
    (text: LocalizedText) => localizeText(text, locale),
    [locale],
  );

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const translated = translate(TRANSLATIONS[locale], key);
      if (translated !== key) {
        return translated;
      }
      if (locale !== 'en') {
        const englishFallback = translate(TRANSLATIONS.en, key);
        if (englishFallback !== key) {
          return englishFallback;
        }
      }
      return fallback ?? key;
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, localize, t }),
    [locale, setLocale, localize, t],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
