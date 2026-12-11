import sql from '@/app/api/utils/sql';

/** Returns up to 3 similar, healthy stations for the error banner's "Try another station" suggestions. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const rows = await sql`SELECT id, countrycode, tags FROM stations WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return Response.json({ stations: [] });
  const stationId = rows[0].id;

  const firstTag = (rows[0].tags || '').split(',')[0]?.trim() || '';
  const countrycode = rows[0].countrycode || '';

  const similar = await sql`
    SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
    FROM stations
    WHERE id <> ${stationId} AND is_broken = false
      AND (countrycode = ${countrycode} OR LOWER(tags) LIKE ${`%${firstTag.toLowerCase()}%`})
    ORDER BY votes DESC LIMIT 3`;

  return Response.json({ stations: similar });
}
