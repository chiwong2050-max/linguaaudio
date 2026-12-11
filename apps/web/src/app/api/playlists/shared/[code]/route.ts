import sql from '@/app/api/utils/sql';

/** Public read-only shared playlist by code. Owner name only if they opted in. */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const rows = await sql`
    SELECT id, name, is_public, show_owner_name, owner_user_id, created_at
    FROM playlists WHERE share_code = ${code} AND is_public = true LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });

  const pl = rows[0];
  let ownerName: string | null = null;
  if (pl.show_owner_name && pl.owner_user_id) {
    const u = await sql`SELECT name FROM "user" WHERE id = ${pl.owner_user_id} LIMIT 1`;
    ownerName = u[0]?.name || null;
  }

  const stations = await sql`
    SELECT s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
    FROM playlist_items pi JOIN stations s ON s.id = pi.station_id
    WHERE pi.playlist_id = ${pl.id} ORDER BY pi.position, pi.id`;

  return Response.json({
    playlist: { name: pl.name, ownerName, createdAt: pl.created_at },
    stations,
  });
}
