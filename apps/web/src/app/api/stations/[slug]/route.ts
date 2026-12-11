import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await sql`SELECT * FROM stations WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });
  const station = rows[0];

  const similar = await sql`
    SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
    FROM stations
    WHERE id <> ${station.id} AND is_broken = false AND (
      countrycode = ${station.countrycode || ''} OR LOWER(tags) LIKE ${`%${(station.tags || '').split(',')[0] || 'zzz'}%`}
    )
    ORDER BY votes DESC LIMIT 6`;

  // More from this country (excludes similar stations)
  const similarIds = similar.map((s) => s.id);
  const moreFromCountry = station.countrycode
    ? await sql`
      SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
      FROM stations
      WHERE id <> ${station.id} AND is_broken = false AND countrycode = ${station.countrycode}
        AND NOT (id = ANY(${similarIds}))
      ORDER BY votes DESC LIMIT 6`
    : [];

  return Response.json({ station, similar, moreFromCountry });
}
