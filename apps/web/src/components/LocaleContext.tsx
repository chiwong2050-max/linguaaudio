'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  LOCALES,
  LOCALE_NAMES,
  isLocale,
  dirFor,
  getTranslator,
  localeFromPathname,
  localePath,
  type Locale,
} from '@/lib/i18n';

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

export function LocaleProvider({
  children,
  initialLocale = 'en',
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const router = useRouter();

  // A language-prefixed URL wins, then the saved choice, then the browser language.
  useEffect(() => {
    const fromUrl = localeFromPathname(window.location.pathname);
    if (fromUrl) {
      setLocaleState(fromUrl);
      return;
    }
    try {
      const match = document.cookie.match(/(?:^|;\s*)la-locale=([a-z]{2})/);
      if (match && isLocale(match[1])) {
        setLocaleState(match[1]);
        return;
      }
    } catch {}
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
    try {
      document.cookie = `${LOCALE_KEY}=${l}; path=/; max-age=31536000; samesite=lax`;
    } catch {}
    // Keep the URL in sync so the server-rendered page matches the choice.
    const target = `${localePath(l, window.location.pathname)}${window.location.search}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (target !== current) router.push(target);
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
