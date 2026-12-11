import sql from '@/app/api/utils/sql';

const CACHE = { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' };

export async function GET() {
  const featured = await sql`
    SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
    FROM stations WHERE is_featured = true AND is_broken = false
    ORDER BY votes DESC LIMIT 8`;
  if (featured.length > 0) return Response.json({ stations: featured }, { headers: CACHE });

  const popular = await sql`
    SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
    FROM stations WHERE is_broken = false
    ORDER BY votes DESC, clickcount DESC LIMIT 8`;
  return Response.json({ stations: popular }, { headers: CACHE });
}
