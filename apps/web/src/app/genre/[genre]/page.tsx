import sql from '@/app/api/utils/sql';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import GenreBrowser from './GenreBrowser';
import { getStationsPage, firstSearchParam } from '@/lib/catalog';
import type { StationListResult } from '@/lib/catalog';
import { SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor, alternatesFor } from '@/lib/site';

export const revalidate = 3600;

async function getGenre(tag: string) {
  const rows = await sql`SELECT tag, station_count FROM genres WHERE tag = ${tag} LIMIT 1`;
  return rows[0] || null;
}

async function getTopCountries(tag: string) {
  return sql`
    SELECT country, COUNT(*)::int AS count FROM stations
    WHERE LOWER(tags) LIKE ${`%${tag}%`} AND is_broken = false AND COALESCE(country, '') <> ''
    GROUP BY country ORDER BY count DESC LIMIT 5`;
}

async function getWorkingCount(tag: string) {
  const rows =
    await sql`SELECT COUNT(*)::int AS c FROM stations WHERE LOWER(tags) LIKE ${`%${tag}%`} AND is_broken = false`;
  return rows[0]?.c || 0;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ genre: string }>;
}): Promise<Metadata> {
  const { genre } = await params;
  const tag = decodeURIComponent(genre);
  const g = await getGenre(tag);
  if (!g) return { title: 'Genre not found' };
  const working = await getWorkingCount(tag);
  const indexable = working >= 3;
  const title = `${tag.charAt(0).toUpperCase() + tag.slice(1)} radio stations`.slice(0, 60);
  const description =
    `Listen to ${working.toLocaleString()} free ${tag} radio stations live. Family-friendly streaming.`.slice(
      0,
      155
    );
  return {
    title,
    description,
    alternates: {
      canonical: urlFor(`/genre/${encodeURIComponent(tag)}`),
      languages: alternatesFor(`/genre/${encodeURIComponent(tag)}`),
    },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: urlFor(`/genre/${encodeURIComponent(tag)}`),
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

export default async function GenrePage({ params, searchParams }: { params: Promise<{ genre: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { genre } = await params;
  const sp = await searchParams;
  const tag = decodeURIComponent(genre);
  const g = await getGenre(tag);
  if (!g) notFound();

  const [countries, working] = await Promise.all([getTopCountries(tag), getWorkingCount(tag)]);
  const indexable = working >= 3;
  const countryList = countries.map((c: any) => c.country).join(', ');

  const initial = await getStationsPage({
    genre: tag,
    q: firstSearchParam(sp['q']),
    language: firstSearchParam(sp['language']),
    sort: firstSearchParam(sp['sort']) || 'popular',
    page: Math.max(1, Number(firstSearchParam(sp['page'])) || 1),
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${tag} radio stations`,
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
      <h1 className="text-2xl font-bold">
        {tag.charAt(0).toUpperCase() + tag.slice(1)} radio stations
      </h1>
      <p className="text-gray-600 dark:text-gray-400">
        {indexable
          ? `${working.toLocaleString()} working stations playing ${tag}${countryList ? `, especially in ${countryList}` : ''}. Pick one and listen free.`
          : 'Stations for this genre are being gathered. Check back soon.'}
      </p>
      <GenreBrowser genre={tag} initial={initial as StationListResult} />
    </div>
  );
}
