'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { LOCALES, LOCALE_NAMES, isLocale, dirFor, getTranslator, type Locale } from '@/lib/i18n';

type LocaleState = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
};

const LocaleContext = createContext<LocaleState | null>(null);

const LOCALE_KEY = 'la-locale';

function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  for (const lang of navigator.languages || [navigator.language]) {
    const base = (lang || '').toLowerCase().split('-')[0];
    if (isLocale(base)) return base;
  }
  return 'en';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  // Detect browser language on mount, then apply any saved choice
  useEffect(() => {
    // Language-prefixed URL wins first (e.g. /es/... sets a cookie in middleware)
    try {
      const match = document.cookie.match(/(?:^|;\s*)la-locale=([a-z]{2})/);
      if (match && isLocale(match[1])) {
        setLocaleState(match[1]);
        return;
      }
    } catch {}
    // Then the visitor's saved choice
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      if (saved && isLocale(saved)) {
        setLocaleState(saved);
        return;
      }
    } catch {}
    setLocaleState(detectLocale());
  }, []);

  // Apply lang and dir to <html> whenever locale changes
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(LOCALE_KEY, l);
    } catch {}
  };

  const value = useMemo(
    () => ({ locale, setLocale, t: getTranslator(locale), dir: dirFor(locale) }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}

export { LOCALES, LOCALE_NAMES };
