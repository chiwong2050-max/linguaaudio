import type { Metadata, Viewport } from 'next';
import './global.css';
import { Providers } from './providers';
import SiteHeader from '@/components/SiteHeader';
import BottomPlayer from '@/components/BottomPlayer';
import FeedbackForm from '@/components/FeedbackForm';
import { PlayerProvider } from '@/components/PlayerContext';
import { SITE_URL, SITE_NAME, SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor } from '@/lib/site';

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
};

export const viewport: Viewport = {
  themeColor: '#4f46e5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Providers>
          <PlayerProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded"
            >
              Skip to main content
            </a>
            <a
              href="#player"
              className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded"
            >
              Skip to player
            </a>
            <SiteHeader />
            <main id="main" className="flex-1 pb-32">
              {children}
            </main>
            <footer className="border-t border-gray-200 dark:border-gray-800 mt-8">
              <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
                <FeedbackForm />
                <nav aria-label="Footer" className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-sm">
                  <a
                    href="/browse"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Browse stations
                  </a>
                  <a
                    href="/radio"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Radio by country
                  </a>
                  <a
                    href="/genre"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Radio by genre
                  </a>
                  <a
                    href="/language"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Radio by language
                  </a>
                  <a
                    href="/stories"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Stories
                  </a>
                  <a
                    href="/podcasts"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Podcasts
                  </a>
                  <a
                    href="/kindness"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Kindness corner
                  </a>
                  <a
                    href="/library"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    My library
                  </a>
                  <a
                    href="/faq"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    FAQ
                  </a>
                  <a
                    href="/about"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    About
                  </a>
                  <a
                    href="/terms"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Terms of Use
                  </a>
                  <a
                    href="/privacy"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/contact"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Contact
                  </a>
                  <a
                    href="/accessibility"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Accessibility
                  </a>
                  <a
                    href="/credits"
                    className="underline hover:text-indigo-600 dark:hover:text-indigo-400 py-1"
                  >
                    Data sources and credits
                  </a>
                </nav>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Lingua Audio links to publicly available streams and feeds. We do not host
                  copyrighted audio. See our{' '}
                  <a href="/credits" className="underline">
                    data sources and credits
                  </a>{' '}
                  and{' '}
                  <a href="/faq" className="underline">
                    FAQ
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
