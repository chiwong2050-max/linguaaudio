'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Menu, X, Sun, Moon, Monitor, Languages } from 'lucide-react';
import { deviceFetch } from '@/utils/device';
import { useLocale, LOCALES, LOCALE_NAMES } from '@/components/LocaleContext';
import { useA11y } from '@/components/A11yContext';

const primaryLinks = [
  { href: '/radio', key: 'nav.radio' },
  { href: '/stories', key: 'nav.stories' },
  { href: '/podcasts', key: 'nav.podcasts' },
  { href: '/videos', key: 'nav.videos' },
  { href: '/about', key: 'nav.about' },
] as const;

const moreLinks = [
  { href: '/browse', key: 'nav.browse' },
  { href: '/genre', key: 'nav.genres' },
  { href: '/language', key: 'nav.languages' },
  { href: '/favourites', key: 'nav.favourites' },
  { href: '/library', key: 'nav.library' },
  { href: '/search', key: 'nav.search' },
] as const;

type Theme = 'light' | 'dark' | 'system';

function applyTheme(t: Theme) {
  const root = document.documentElement;
  const dark =
    t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', dark);
  localStorage.setItem('la-theme', t);
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('system');
  const { locale, setLocale, t } = useLocale();
  const {
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    reducedMotion,
    setReducedMotion,
  } = useA11y();

  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await deviceFetch('/api/me');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const chooseTheme = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
  };

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="font-bold text-lg text-indigo-600 dark:text-indigo-400 shrink-0">
          Lingua Audio
        </Link>
        <nav aria-label={t('nav.mainMenu')} className="hidden md:flex items-center gap-1">
          {primaryLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-2 rounded text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={t('nav.menu')}
          className="flex items-center gap-1 px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
          <span className="text-sm font-medium">{t('nav.menu')}</span>
        </button>
      </div>
      {open && (
        <nav
          aria-label={t('nav.mainMenu')}
          className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
        >
          <div className="max-w-5xl mx-auto px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1">
            <div className="contents md:hidden">
              {primaryLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="px-3 py-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"
                >
                  {t(l.key)}
                </Link>
              ))}
            </div>
            {moreLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="px-3 py-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"
              >
                {t(l.key)}
              </Link>
            ))}
          </div>
          <div className="max-w-5xl mx-auto px-4 pb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">{t('nav.theme')}:</span>
            {(
              [
                ['light', Sun, t('nav.light')],
                ['dark', Moon, t('nav.dark')],
                ['system', Monitor, t('nav.system')],
              ] as const
            ).map(([th, Icon, label]) => (
              <button
                key={th}
                onClick={() => chooseTheme(th)}
                aria-pressed={theme === th}
                className={`flex items-center gap-1 px-3 py-2 rounded text-sm border ${
                  theme === th
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
          <div className="max-w-5xl mx-auto px-4 pb-4 flex flex-wrap items-center gap-2">
            <Languages size={16} className="text-gray-500" aria-hidden />
            <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">
              {t('nav.language')}:
            </span>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              aria-label={t('nav.language')}
              className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {LOCALE_NAMES[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="max-w-5xl mx-auto px-4 pb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">
              {t('a11y.title')}:
            </span>
            <button
              onClick={() => setHighContrast(!highContrast)}
              aria-pressed={highContrast}
              className={`flex items-center gap-1 px-3 py-2 rounded text-sm border ${
                highContrast
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              {t('a11y.highContrast')}
            </button>
            <button
              onClick={() => setLargeText(!largeText)}
              aria-pressed={largeText}
              className={`flex items-center gap-1 px-3 py-2 rounded text-sm border ${
                largeText
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              {t('a11y.largerText')}
            </button>
            <button
              onClick={() => setReducedMotion(!reducedMotion)}
              aria-pressed={reducedMotion}
              className={`flex items-center gap-1 px-3 py-2 rounded text-sm border ${
                reducedMotion
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              {t('a11y.reduceMotion')}
            </button>
          </div>
          <div className="max-w-5xl mx-auto px-4 pb-4 text-sm">
            {me.data?.user ? (
              <span className="text-gray-600 dark:text-gray-400">
                {t('nav.signedInAs')}{' '}
                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="underline font-medium"
                >
                  {me.data.user.name || me.data.user.email}
                </Link>{' '}
                ·{' '}
                <Link href="/account/logout" onClick={() => setOpen(false)} className="underline">
                  {t('nav.signOut')}
                </Link>
              </span>
            ) : (
              <Link
                href="/account/signin"
                onClick={() => setOpen(false)}
                className="underline text-indigo-600 dark:text-indigo-400"
              >
                {t('nav.signIn')}
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
