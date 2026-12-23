import sql from '@/app/api/utils/sql';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import CountryBrowser from './CountryBrowser';
import { getStationsPage, firstSearchParam } from '@/lib/catalog';
import type { StationListResult } from '@/lib/catalog';
import { getCountrySpotlight } from '@/lib/stationGuides';
import { SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor, alternatesFor } from '@/lib/site';

export const revalidate = 3600;

async function getCountry(code: string) {
  const rows =
    await sql`SELECT code, name, station_count FROM countries WHERE code = ${code} LIMIT 1`;
  return rows[0] || null;
}

async function getTopGenres(code: string) {
  return sql`
    SELECT tag, COUNT(*)::int AS count FROM (
      SELECT LOWER(TRIM(unnest(string_to_array(tags, ',')))) AS tag
      FROM stations
      WHERE countrycode = ${code} AND is_broken = false AND COALESCE(tags, '') <> ''
    ) t
    WHERE tag <> ''
    GROUP BY tag ORDER BY count DESC LIMIT 5`;
}

async function getWorkingCount(code: string) {
  const rows =
    await sql`SELECT COUNT(*)::int AS c FROM stations WHERE countrycode = ${code} AND is_broken = false`;
  return rows[0]?.c || 0;
}

/** Only link to a spotlight station while it is still in the catalogue. */
async function getSpotlightStation(slug: string) {
  const rows =
    await sql`SELECT slug FROM stations WHERE slug = ${slug} AND is_broken = false LIMIT 1`;
  return rows[0] || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const c = await getCountry(country.toUpperCase());
  if (!c) return { title: 'Country not found' };
  const working = await getWorkingCount(c.code);
  const indexable = working >= 3;
  const title = `Radio stations in ${c.name}`.slice(0, 60);
  const description =
    `Listen to ${working.toLocaleString()} live radio stations from ${c.name}. Free, family-friendly streaming.`.slice(
      0,
      155
    );
  return {
    title,
    description,
    alternates: {
      canonical: urlFor(`/radio/${c.code.toLowerCase()}`),
      languages: alternatesFor(`/radio/${c.code.toLowerCase()}`),
    },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: urlFor(`/radio/${c.code.toLowerCase()}`),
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

export default async function CountryPage({ params, searchParams }: { params: Promise<{ country: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { country } = await params;
  const sp = await searchParams;
  const code = country.toUpperCase();
  const c = await getCountry(code);
  if (!c) notFound();

  const initial = await getStationsPage({
    country: code,
    q: firstSearchParam(sp['q']),
    genre: firstSearchParam(sp['genre']),
    language: firstSearchParam(sp['language']),
    sort: firstSearchParam(sp['sort']) || 'popular',
    page: Math.max(1, Number(firstSearchParam(sp['page'])) || 1),
  });

  const [genres, working] = await Promise.all([getTopGenres(c.code), getWorkingCount(c.code)]);
  const indexable = working >= 3;
  const genreList = genres.map((g: any) => g.tag).join(', ');

  const spotlight = getCountrySpotlight(c.code);
  const spotlightStation = spotlight ? await getSpotlightStation(spotlight.stationSlug) : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Radio stations in ${c.name}`,
    numberOfItems: working,
    itemListElement: genres.slice(0, 5).map((g: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: g.tag,
      url: urlFor(`/genre/${encodeURIComponent(g.tag)}`),
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-2xl font-bold">Radio stations in {c.name}</h1>
      <p className="text-gray-600 dark:text-gray-400">
        {indexable
          ? `${working.toLocaleString()} working stations${genreList ? `, with strong coverage of ${genreList}` : ''}. Pick one and listen free.`
          : 'Stations from this country are being gathered. Check back soon.'}
      </p>
      {spotlight && spotlightStation && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Spotlight:{' '}
          <Link
            href={`/station/${spotlight.stationSlug}`}
            className="underline hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {spotlight.label}
          </Link>{' '}
          {spotlight.blurb}
        </p>
      )}
      <CountryBrowser code={c.code} name={c.name} initial={initial as StationListResult} />
    </div>
  );
}
