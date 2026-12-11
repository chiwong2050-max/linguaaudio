import sql from '@/app/api/utils/sql';
import { continentForCountryCode, continentOrder } from '@/lib/continents';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'countries'; // countries | genres | languages
  const q = (searchParams.get('q') || '').toLowerCase();

  if (type === 'genres') {
    // Only genres that have at least one working station
    const rows = await sql`
      SELECT g.tag, g.station_count
      FROM genres g
      WHERE g.station_count > 0 AND LOWER(g.tag) LIKE ${`%${q}%`}
      ORDER BY g.station_count DESC, g.tag LIMIT 100`;
    return Response.json(
      { items: rows },
      { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } }
    );
  }
  if (type === 'languages') {
    const rows = await sql`
      SELECT l.name, l.station_count
      FROM languages l
      WHERE l.station_count > 0 AND LOWER(l.name) LIKE ${`%${q}%`}
      ORDER BY l.station_count DESC, l.name LIMIT 100`;
    return Response.json(
      { items: rows },
      { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } }
    );
  }

  // Countries grouped by continent, only countries with working stations
  const rows = await sql`
    SELECT code, name, station_count FROM countries
    WHERE station_count > 0 AND LOWER(name) LIKE ${`%${q}%`}`;
  const grouped: Record<string, { code: string; name: string; station_count: number }[]> = {};
  for (const r of rows) {
    const continent = continentForCountryCode(r.code);
    if (!grouped[continent]) grouped[continent] = [];
    grouped[continent].push({
      code: r.code,
      name: r.name,
      station_count: r.station_count,
    });
  }
  const continents = Object.entries(grouped)
    .map(([name, countries]) => ({
      name,
      station_count: countries.reduce((a, c) => a + c.station_count, 0),
      countries: countries.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort(
      (a, b) => continentOrder(a.name) - continentOrder(b.name) || a.name.localeCompare(b.name)
    );

  return Response.json(
    { continents, items: rows },
    { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } }
  );
}
