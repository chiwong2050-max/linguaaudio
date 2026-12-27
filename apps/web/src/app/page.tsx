import type { Metadata } from 'next';
import Link from 'next/link';
import HomeClient from './HomeClient';
import StationIndex from './StationIndex';
import {
  getAllStationLinks,
  getFeaturedStations,
  getTopCountries,
  getTopGenres,
  getTopLanguages,
} from '@/lib/catalog';
import { SITE_NAME, urlFor, alternatesFor } from '@/lib/site';
import { getRequestLocale } from '@/lib/request-locale';
import { localePath, t } from '@/lib/i18n';

// Revalidate so the server-rendered stations, countries and languages stay
// fresh while the page is still served from cache.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: `${SITE_NAME} — free radio, stories and podcasts`,
    description:
      'Lingua Audio is free live radio, public-domain audiobook stories and podcasts from around the world. Family-friendly, accessible, no account needed.',
    alternates: {
      canonical: urlFor(localePath(locale, '/')),
      languages: alternatesFor('/'),
    },
  };
}

const FAQ_KEYS: [string, string][] = [
  ['home.faqQ1', 'home.faqA1'],
  ['home.faqQ2', 'home.faqA2'],
  ['home.faqQ3', 'home.faqA3'],
  ['home.faqQ4', 'home.faqA4'],
  ['home.faqQ5', 'home.faqA5'],
  ['home.faqQ6', 'home.faqA6'],
];

const linkClass = 'underline text-indigo-600 dark:text-indigo-400';

export default async function Home() {
  const locale = await getRequestLocale();
  const [stations, countries, genres, languages, stationIndex] = await Promise.all([
    getFeaturedStations(12),
    getTopCountries(24),
    getTopGenres(18),
    getTopLanguages(18),
    getAllStationLinks(),
  ]);

  const faqs = FAQ_KEYS.map(([q, a]) => [t(locale, q), t(locale, a)] as const);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <>
      <HomeClient
        initialFeatured={stations}
        initialCountries={countries}
        initialGenres={genres}
        initialLanguages={languages}
      />
      <section className="max-w-5xl mx-auto px-4 pb-10 space-y-4">
        <details className="rounded-xl border border-gray-200 dark:border-gray-800">
          <summary className="cursor-pointer px-4 py-3 font-semibold">{t(locale, 'home.aboutTitle')} &amp; {t(locale, 'home.faqTitle')}</summary>
          <div className="px-4 pb-4 space-y-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">{t(locale, 'home.aboutTitle')}</h2>
          <p className="text-gray-600 dark:text-gray-400">{t(locale, 'home.aboutBody')}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">{t(locale, 'home.onePlaceTitle')}</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {t(locale, 'home.onePlaceBody')}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">{t(locale, 'home.chooseTitle')}</h3>
          <p className="text-gray-600 dark:text-gray-400">{t(locale, 'home.chooseBody')}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">{t(locale, 'home.howTitle')}</h3>
          <ol className="list-decimal pl-5 space-y-1 text-gray-600 dark:text-gray-400">
            <li>{t(locale, 'home.howStep1')}</li>
            <li>{t(locale, 'home.howStep2')}</li>
            <li>{t(locale, 'home.howStep3')}</li>
            <li>{t(locale, 'home.howStep4')}</li>
            <li>{t(locale, 'home.howStep5')}</li>
          </ol>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">{t(locale, 'home.whoTitle')}</h3>
          <p className="text-gray-600 dark:text-gray-400">{t(locale, 'home.whoBody')}</p>
        </div>

        <div className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-6">
          <h2 className="text-xl font-semibold">{t(locale, 'home.faqTitle')}</h2>
          {faqs.map(([q, a]) => (
            <div key={q} className="space-y-1">
              <h3 className="font-medium">{q}</h3>
              <p className="text-gray-600 dark:text-gray-400">{a}</p>
            </div>
          ))}
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t(locale, 'home.faqMore')}{' '}
            <Link href="/faq" className={linkClass}>
              {t(locale, 'home.faqMoreLink')}
            </Link>
            .
          </p>
        </div>

          </div>
        </details>

        {stationIndex.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
            <details>
              <summary className="cursor-pointer text-lg font-semibold">
                {t(locale, 'home.browseStations')} ({stationIndex.length.toLocaleString()})
              </summary>
              <StationIndex links={stationIndex.map(({ slug, name }) => [slug, name] as const)} />
            </details>
          </div>
        )}
      </section>
    </>
  );
}
