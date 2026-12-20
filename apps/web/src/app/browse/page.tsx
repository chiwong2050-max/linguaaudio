import type { Metadata } from 'next';
import { getStationsPage, firstSearchParam } from '@/lib/catalog';
import { pageMetadata, alternatesFor } from '@/lib/site';
import BrowseClient from './BrowseClient';

const FILTER_PARAMS = ['q', 'country', 'genre', 'language', 'sort', 'page'];

/**
 * Filtered or paginated browse results are noindex — those URLs are near-infinite
 * and have no fixed content. The unfiltered /browse page stays indexable.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = FILTER_PARAMS.some((key) => {
    const value = sp[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  });
  return pageMetadata({
    path: '/browse',
    title: 'Browse radio stations',
    description:
      'Browse live radio stations from around the world by country, genre or language, search by name, and start listening for free.',
    languages: alternatesFor('/browse'),
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initial = await getStationsPage({
    q: firstSearchParam(sp['q']),
    country: firstSearchParam(sp['country']),
    genre: firstSearchParam(sp['genre']),
    language: firstSearchParam(sp['language']),
    sort: firstSearchParam(sp['sort']) || 'popular',
    page: Math.max(1, Number(firstSearchParam(sp['page'])) || 1),
  });

  return <BrowseClient initial={initial} />;
}
