import sql from '@/app/api/utils/sql';

/**
 * Indexability rules shared by sitemaps and page metadata:
 * - Pages with fewer than 3 working stations are noindex.
 * - Broken stations are excluded entirely.
 */

export type IndexableCountry = { code: string; name: string; station_count: number };
export type IndexableGenre = { tag: string; station_count: number };
export type IndexableLanguage = { name: string; station_count: number };

export async function getIndexableCountries(): Promise<IndexableCountry[]> {
  const rows = await sql`
    SELECT code, name, station_count FROM countries
    WHERE station_count >= 3 ORDER BY station_count DESC`;
  return rows as IndexableCountry[];
}

export async function getIndexableGenres(): Promise<IndexableGenre[]> {
  const rows = await sql`
    SELECT tag, station_count FROM genres
    WHERE station_count >= 3 ORDER BY station_count DESC`;
  return rows as IndexableGenre[];
}

export async function getIndexableLanguages(): Promise<IndexableLanguage[]> {
  const rows = await sql`
    SELECT name, station_count FROM languages
    WHERE station_count >= 3 ORDER BY station_count DESC`;
  return rows as IndexableLanguage[];
}

export async function getIndexableStations(): Promise<{ slug: string; updated_at: string }[]> {
  const rows = await sql`
    SELECT slug, COALESCE(last_checked_at, created_at) AS updated_at
    FROM stations WHERE is_broken = false ORDER BY votes DESC LIMIT 20000`;
  return rows as { slug: string; updated_at: string }[];
}

export async function getIndexableStories(): Promise<{ slug: string; created_at: string }[]> {
  const rows = await sql`SELECT slug, created_at FROM stories ORDER BY created_at DESC LIMIT 10000`;
  return rows as { slug: string; created_at: string }[];
}

export async function getIndexablePodcasts(): Promise<{ slug: string; created_at: string }[]> {
  const rows = await sql`SELECT slug, created_at FROM podcasts WHERE explicit = false ORDER BY created_at DESC LIMIT 10000`;
  return rows as { slug: string; created_at: string }[];
}
