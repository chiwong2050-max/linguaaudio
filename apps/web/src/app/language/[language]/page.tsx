import sql from '@/app/api/utils/sql';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import LanguageBrowser from './LanguageBrowser';
import LanguageLessonVideos from '@/components/LanguageLessonVideos';
import { getStationsPage, firstSearchParam } from '@/lib/catalog';
import type { StationListResult } from '@/lib/catalog';
import {
  getLanguageGuide,
  type LanguageGuideData,
  type LanguageGuideStation,
} from '@/lib/languageGuides';
import { SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor, alternatesFor } from '@/lib/site';

export const revalidate = 3600;

function titleCase(s: string) {
  return s
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

async function getLanguage(name: string) {
  const rows = await sql`SELECT name, station_count FROM languages WHERE name = ${name} LIMIT 1`;
  return rows[0] || null;
}

async function getTopCountries(name: string) {
  return sql`
    SELECT country, COUNT(*)::int AS count FROM stations
    WHERE language = ${name} AND is_broken = false AND COALESCE(country, '') <> ''
    GROUP BY country ORDER BY count DESC LIMIT 5`;
}

// Same filter the station browser uses (language may be a comma-separated list),
// so the count in the metadata matches the "N stations found" on the page.
async function getWorkingCount(name: string) {
  const rows = await sql`
    SELECT COUNT(*)::int AS c FROM stations
    WHERE is_broken = false AND LOWER(language) LIKE LOWER(${`%${name}%`})`;
  return rows[0]?.c || 0;
}

/** Most common tags among the language's working stations, for a guide intro. */
async function getTopGenres(name: string): Promise<{ tag: string }[]> {
  const rows = await sql`
    SELECT tag, COUNT(*)::int AS count FROM (
      SELECT LOWER(TRIM(unnest(string_to_array(tags, ',')))) AS tag
      FROM stations
      WHERE is_broken = false
        AND LOWER(language) LIKE LOWER(${`%${name}%`})
        AND COALESCE(tags, '') <> ''
    ) t
    WHERE tag <> ''
    GROUP BY tag ORDER BY count DESC, tag LIMIT 5`;
  return rows.map((row) => ({ tag: String(row.tag) }));
}

async function getGuideStation(slug: string): Promise<LanguageGuideStation | null> {
  const rows = await sql`
    SELECT slug, name, country, tags FROM stations
    WHERE slug = ${slug} AND is_broken = false LIMIT 1`;
  return (rows[0] as LanguageGuideStation | undefined) || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ language: string }>;
}): Promise<Metadata> {
  const { language } = await params;
  const name = titleCase(decodeURIComponent(language));
  const l = await getLanguage(name);
  if (!l) return { title: 'Language not found' };
  const working = await getWorkingCount(name);
  const indexable = working >= 3;
  const guide = getLanguageGuide(name);
  const title = guide ? guide.title : `${name} radio stations`.slice(0, 60);
  const description = guide
    ? guide.description(working)
    : `Listen to ${working.toLocaleString()} free radio stations in ${name}. Live streaming, family-friendly.`.slice(
        0,
        155
      );
  return {
    title,
    description,
    alternates: {
      canonical: urlFor(`/language/${encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'))}`),
      languages: alternatesFor(
        `/language/${encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'))}`
      ),
    },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: urlFor(`/language/${encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'))}`),
      type: 'website',
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
  };
}

export default async function LanguagePage({
  params,
  searchParams,
}: {
  params: Promise<{ language: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { language } = await params;
  const sp = await searchParams;
  const name = titleCase(decodeURIComponent(language));
  const l = await getLanguage(name);
  if (!l) notFound();

  const [countries, initial] = await Promise.all([
    getTopCountries(name),
    getStationsPage({
      language: name,
      q: firstSearchParam(sp['q']),
      genre: firstSearchParam(sp['genre']),
      sort: firstSearchParam(sp['sort']) || 'popular',
      page: Math.max(1, Number(firstSearchParam(sp['page'])) || 1),
    }),
  ]);
  // The browser renders this same total as "N stations found".
  const working = initial.total;
  const indexable = working >= 3;
  const countryList = countries.map((c: any) => c.country).join(', ');

  const guide = getLanguageGuide(name);
  let guideData: LanguageGuideData | null = null;
  if (guide) {
    const genres = await getTopGenres(name);
    const station = guide.stationSlug ? await getGuideStation(guide.stationSlug) : null;
    guideData = {
      language: name,
      working,
      countries: countries.map((c: any) => c.country).filter(Boolean),
      genres: genres.map((g) => g.tag),
      station,
    };
  }
  const faqs = guide && guideData ? guide.faqs(guideData) : [];
  const related = guide && guideData ? guide.related(guideData) : [];

  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${name} radio stations`,
    numberOfItems: working,
    itemListElement: countries.slice(0, 5).map((c: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.country,
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <h1 className="text-2xl font-bold">{guide ? guide.heading : `${name} radio stations`}</h1>
      <p className="text-gray-600 dark:text-gray-400">
        {guideData && guide
          ? guide.intro(guideData)
          : indexable
            ? `${working.toLocaleString()} working stations broadcasting in ${name}${countryList ? `, especially in ${countryList}` : ''}. Pick one and listen free.`
            : 'Stations in this language are being gathered. Check back soon.'}
      </p>
      {guideData && guide?.miniGuide ? (
        <section className="space-y-3" data-growth="growth-theme-3">
          <p
            dangerouslySetInnerHTML={{ __html: guide?.miniGuide(guideData) ?? '' }}
          />
        </section>
      ) : null}
      <LanguageBrowser language={name} initial={initial as StationListResult} />

      <LanguageLessonVideos
        language={decodeURIComponent(language).toLowerCase().replace(/\s+/g, '-')}
        displayName={name}
      />

      {faqs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">{name} radio questions</h2>
          <dl className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-medium">{faq.question}</dt>
                <dd className="text-sm text-gray-600 dark:text-gray-400">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <nav aria-label="Related pages" className="flex flex-wrap gap-2 text-sm">
          {related.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
