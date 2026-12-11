import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const rows =
    await sql`SELECT id, name FROM playlists WHERE share_code = ${code} AND is_public = true LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });
  const stations = await sql`
    SELECT s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
    FROM playlist_items pi JOIN stations s ON s.id = pi.station_id
    WHERE pi.playlist_id = ${rows[0].id} ORDER BY pi.added_at DESC`;
  return Response.json({ playlist: rows[0], stations });
}
