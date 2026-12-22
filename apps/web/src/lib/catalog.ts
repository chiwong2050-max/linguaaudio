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

export type StationLink = { slug: string; name: string };

/**
 * Every working station as a plain link target, A-Z. The homepage renders
 * these as normal <a href> links so each station page is reachable from the
 * homepage and no indexable station is orphaned from the rest of the site.
 */
export async function getAllStationLinks(): Promise<StationLink[]> {
  try {
    return (await sql`
      SELECT slug, name FROM stations WHERE is_broken = false
      ORDER BY LOWER(name), slug`) as StationLink[];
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

export type StationListFilterOption = { value: string; label: string; count: number };

export type StationListResult = {
  stations: StationSummary[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
  facets: {
    genres: StationListFilterOption[];
    languages: StationListFilterOption[];
  };
};

export type StationListQuery = {
  q?: string;
  country?: string;
  genre?: string;
  language?: string;
  sort?: string;
  page?: number;
};

export type StationDetail = {
  station: StationSummary & { [key: string]: any };
  similar: StationSummary[];
  moreFromCountry: StationSummary[];
};

/** First value of a Next.js search param (arrays come from repeated keys). */
export function firstSearchParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

/**
 * Shared station list query used by both the /api/stations route and the
 * server-rendered language/genre/country/browse pages, so the initial HTML
 * matches what the client would fetch after hydration.
 */
export async function queryStationsPage(input: StationListQuery): Promise<StationListResult> {
  const q = input.q || '';
  const country = input.country || '';
  const genre = input.genre || '';
  const language = input.language || '';
  const sort = input.sort || 'popular';
  const page = Math.max(1, Number(input.page) || 1);
  const perPage = 24;

  const where: string[] = ['is_broken = false'];
  const values: any[] = [];
  const add = (clause: string, val: any) => {
    values.push(val);
    where.push(clause.replace('?', `$${values.length}`));
  };

  if (q) add('LOWER(name) LIKE LOWER(?)', `%${q}%`);
  if (country) add('countrycode = ?', country);
  if (genre) add('LOWER(tags) LIKE LOWER(?)', `%${genre}%`);
  if (language) add('LOWER(language) LIKE LOWER(?)', `%${language}%`);

  const orderBy =
    sort === 'az'
      ? 'LOWER(name) ASC'
      : sort === 'newest'
        ? 'created_at DESC'
        : 'votes DESC, clickcount DESC';

  const whereSql = where.join(' AND ');
  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM stations WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = (await sql(
    `SELECT id, slug, name, favicon, country, countrycode, state, tags, bitrate, codec, votes, clickcount, is_featured
     FROM stations WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    values
  )) as StationSummary[];

  // Facets: top genres and languages within the current filter (ignoring the
  // genre/language filter itself so the dropdowns stay useful).
  const facetWhere: string[] = ['is_broken = false'];
  const facetValues: any[] = [];
  const addFacet = (clause: string, val: any) => {
    facetValues.push(val);
    facetWhere.push(clause.replace('?', `$${facetValues.length}`));
  };
  if (q) addFacet('LOWER(name) LIKE LOWER(?)', `%${q}%`);
  if (country) addFacet('countrycode = ?', country);

  const facetWhereSql = facetWhere.join(' AND ');
  const genreFacets = await sql(
    `SELECT tag, COUNT(*)::int AS c FROM (
       SELECT LOWER(TRIM(unnest(string_to_array(tags, ',')))) AS tag
       FROM stations WHERE ${facetWhereSql}
     ) t WHERE tag <> '' GROUP BY tag ORDER BY c DESC LIMIT 30`,
    facetValues
  );
  const languageFacets = await sql(
    `SELECT TRIM(split_part(language, ',', 1)) AS name, COUNT(*)::int AS c
     FROM stations WHERE ${facetWhereSql} AND COALESCE(language,'') <> ''
     GROUP BY TRIM(split_part(language, ',', 1)) ORDER BY c DESC LIMIT 30`,
    facetValues
  );

  return {
    stations: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    facets: {
      genres: genreFacets.map((g: any) => ({ value: g.tag, label: g.tag, count: g.c })),
      languages: languageFacets.map((l: any) => ({
        value: l.name,
        label: l.name,
        count: l.c,
      })),
    },
  };
}

/** Page-side wrapper: a database failure degrades to an empty list. */
export async function getStationsPage(input: StationListQuery): Promise<StationListResult> {
  try {
    return await queryStationsPage(input);
  } catch {
    const page = Math.max(1, Number(input.page) || 1);
    return {
      stations: [],
      total: 0,
      page,
      perPage: 24,
      pages: 1,
      facets: { genres: [], languages: [] },
    };
  }
}

/** Station details plus related stations (same language or country). */
export async function queryStationDetail(slug: string): Promise<StationDetail | null> {
  const rows = await sql`SELECT * FROM stations WHERE slug = ${slug} LIMIT 1`;
  const station = rows[0];
  if (!station) return null;

  const countryCode = station.countrycode || '';
  const firstLanguage = (station.language || '').split(',')[0]?.trim() || '';
  const firstTag = (station.tags || '').split(',')[0]?.trim() || '';

  let similar = (await sql`
    SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
    FROM stations
    WHERE id <> ${station.id} AND is_broken = false AND (
      (${countryCode} <> '' AND countrycode = ${countryCode})
      OR (${firstLanguage} <> '' AND LOWER(language) LIKE ${`%${firstLanguage.toLowerCase()}%`})
    )
    ORDER BY votes DESC, clickcount DESC LIMIT 12`) as StationSummary[];

  // Fill up to 6 related stations with stations sharing the first tag when
  // language/country alone does not provide enough.
  if (similar.length < 6 && firstTag) {
    const existingIds = similar.map((s) => s.id);
    const fill = (await sql`
      SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
      FROM stations
      WHERE id <> ${station.id} AND is_broken = false
        AND NOT (id = ANY(${existingIds}))
        AND LOWER(tags) LIKE LOWER(${`%${firstTag}%`})
      ORDER BY votes DESC, clickcount DESC LIMIT ${12 - similar.length}`) as StationSummary[];
    similar = [...similar, ...fill];
  }

  const similarIds = similar.map((s) => s.id);
  const moreFromCountry = countryCode
    ? ((await sql`
        SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
        FROM stations
        WHERE id <> ${station.id} AND is_broken = false AND countrycode = ${countryCode}
          AND NOT (id = ANY(${similarIds}))
        ORDER BY votes DESC LIMIT 6`) as StationSummary[])
    : [];

  return { station: station as StationDetail['station'], similar, moreFromCountry };
}

/** Page-side wrapper for station details. */
export async function getStationDetail(slug: string): Promise<StationDetail | null> {
  try {
    return await queryStationDetail(slug);
  } catch {
    return null;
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
