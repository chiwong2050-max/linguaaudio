import sql from '@/app/api/utils/sql';

/** Report a shared playlist (no auth needed, rate-limited by table). */
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const body = await request.json().catch(() => ({}));
  const message = String(body.message || '').slice(0, 1000);

  const rows = await sql`
    SELECT id FROM playlists WHERE share_code = ${code} AND is_public = true LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });

  await sql`INSERT INTO reports (station_id, type, message) VALUES (NULL, 'playlist', ${`Playlist ${code}: ${message || 'reported'}`})`;
  return Response.json({ ok: true });
}
