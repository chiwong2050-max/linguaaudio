/**
 * Server-side reads for the catalogue pages. These run in Server Components so
 * the initial HTML already contains real stations, countries and languages
 * instead of client-side loading placeholders.
 *
 * Every read is wrapped so a missing or unreachable database degrades to an
 * empty list rather than failing the page or the build.
 */
import sql from '@/app/api/utils/sql';
import { continentForCountryCode, continentOrder } from '@/lib/continents';

export type StationSummary = {
  id: number;
  slug: string;
  name: string;
  favicon: string | null;
  country: string | null;
  countrycode: string | null;
  tags: string | null;
  bitrate: number | null;
  votes: number | null;
};

export type CountrySummary = { code: string; name: string; station_count: number };
export type LanguageSummary = { name: string; station_count: number };
export type GenreSummary = { tag: string; station_count: number };
export type ContinentSummary = { name: string; station_count: number; countries: CountrySummary[] };

/** Popular stations for the homepage and /radio. Featured first, then most played. */
export async function getFeaturedStations(limit = 12): Promise<StationSummary[]> {
  try {
    const featured = (await sql`
      SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
      FROM stations WHERE is_featured = true AND is_broken = false
      ORDER BY votes DESC LIMIT ${limit}`) as StationSummary[];
    if (featured.length > 0) return featured;
    return (await sql`
      SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
      FROM stations WHERE is_broken = false
      ORDER BY votes DESC, clickcount DESC LIMIT ${limit}`) as StationSummary[];
  } catch {
    return [];
  }
}

/** Countries with working stations, most stocked first. */
export async function getTopCountries(limit = 24): Promise<CountrySummary[]> {
  try {
    return (await sql`
      SELECT code, name, station_count FROM countries
      WHERE station_count > 0
      ORDER BY station_count DESC, name LIMIT ${limit}`) as CountrySummary[];
  } catch {
    return [];
  }
}

/** Languages with working stations, most stocked first. */
export async function getTopLanguages(limit = 18): Promise<LanguageSummary[]> {
  try {
    return (await sql`
      SELECT name, station_count FROM languages
      WHERE station_count > 0
      ORDER BY station_count DESC, name LIMIT ${limit}`) as LanguageSummary[];
  } catch {
    return [];
  }
}

/** Genres with working stations, most stocked first. */
export async function getTopGenres(limit = 18): Promise<GenreSummary[]> {
  try {
    return (await sql`
      SELECT tag, station_count FROM genres
      WHERE station_count > 0
      ORDER BY station_count DESC, tag LIMIT ${limit}`) as GenreSummary[];
  } catch {
    return [];
  }
}

/** Countries grouped into continents for the /radio accordion. */
export async function getContinents(): Promise<ContinentSummary[]> {
  try {
    const rows = (await sql`
      SELECT code, name, station_count FROM countries WHERE station_count > 0`) as CountrySummary[];
    const grouped: Record<string, CountrySummary[]> = {};
    for (const row of rows) {
      const continent = continentForCountryCode(row.code);
      if (!grouped[continent]) grouped[continent] = [];
      grouped[continent].push(row);
    }
    return Object.entries(grouped)
      .map(([name, countries]) => ({
        name,
        station_count: countries.reduce((a, c) => a + c.station_count, 0),
        countries: [...countries].sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort(
        (a, b) => continentOrder(a.name) - continentOrder(b.name) || a.name.localeCompare(b.name)
      );
  } catch {
    return [];
  }
}
