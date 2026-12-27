import type { Metadata, Viewport } from 'next';
import './global.css';
import { Providers } from './providers';
import SiteHeader from '@/components/SiteHeader';
import SisterApps from '@/components/SisterApps';
import BottomPlayer from '@/components/BottomPlayer';
import FeedbackForm from '@/components/FeedbackForm';
import { PlayerProvider } from '@/components/PlayerContext';
import { SITE_URL, SITE_NAME, SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor } from '@/lib/site';
import { getRequestLocale } from '@/lib/request-locale';
import { getSisterApps } from '@/lib/sisterApps';
import { dirFor, t } from '@/lib/i18n';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — free radio, stories and podcasts`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    'Listen to live radio stations, public-domain audiobook stories and podcasts from around the world. Free, family-friendly and accessible.',
  alternates: { canonical: SITE_URL },
  icons: {
    icon: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    url: SITE_URL,
    title: `${SITE_NAME} — free radio, stories and podcasts`,
    description:
      'Live radio, public-domain stories and podcasts from around the world. Free and family-friendly.',
    images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
  },
  twitter: {
    card: 'summary',
    title: `${SITE_NAME} — free radio, stories and podcasts`,
    description:
      'Live radio, public-domain stories and podcasts from around the world. Free and family-friendly.',
    images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Viewport is exported for the <meta> tag
export const viewport: Viewport = {
  themeColor: '#4f46e5',
  width: 'device-width',
  initialScale: 1,
  userScalable: true,
};

const footerLinks = [
  ['/browse', 'footer.browseStations'],
  ['/radio', 'footer.radioByCountry'],
  ['/genre', 'footer.radioByGenre'],
  ['/language', 'footer.radioByLanguage'],
  ['/stories', 'nav.stories'],
  ['/podcasts', 'nav.podcasts'],
  ['/videos', 'nav.videos'],
  ['/kindness', 'nav.kindness'],
  ['/library', 'nav.library'],
  ['/faq', 'nav.faq'],
  ['/about', 'nav.about'],
  ['/terms', 'footer.terms'],
  ['/privacy', 'footer.privacy'],
  ['/contact', 'nav.contact'],
  ['/accessibility', 'nav.accessibility'],
  ['/credits', 'nav.credits'],
] as const;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, sisterApps] = await Promise.all([getRequestLocale(), getSisterApps()]);

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${urlFor('/search')}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
  };

  return (
    <html lang={locale} dir={dirFor(locale)} suppressHydrationWarning>
      <body className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Providers initialLocale={locale}>
          <PlayerProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded"
            >
              {t(locale, 'a11y.skipMain')}
            </a>
            <a
              href="#player"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded"
            >
              {t(locale, 'a11y.skipPlayer')}
            </a>
            <SiteHeader />
            <main id="main" className="flex-1 pb-32">
              {children}
            </main>
            <footer className="border-t border-gray-200 dark:border-gray-800 mt-8">
              <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
                <FeedbackForm />
                <SisterApps apps={sisterApps} heading={t(locale, 'footer.moreApps')} />
                <nav aria-label="Footer" className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-sm">
                  {footerLinks.map(([href, key]) => (
                    <a
                      key={href}
                      href={href}
                      className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                    >
                      {t(locale, key)}
                    </a>
                  ))}
                </nav>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t(locale, 'footer.disclaimer')}{' '}
                  <a href="/credits" className="underline">
                    {t(locale, 'nav.credits')}
                  </a>{' '}
                  ·{' '}
                  <a href="/faq" className="underline">
                    {t(locale, 'nav.faq')}
                  </a>
                  .
                </p>
              </div>
            </footer>
            <BottomPlayer />
          </PlayerProvider>
        </Providers>
      </body>
    </html>
  );
}
