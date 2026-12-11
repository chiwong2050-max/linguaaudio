import sql from '@/app/api/utils/sql';
import { getIdentity } from '../utils/identity';

export async function GET(request: Request) {
  const { userId, deviceId } = await getIdentity(request);
  const owner = userId ? sql`user_id = ${userId}` : sql`device_id = ${deviceId || 'anonymous'}`;
  const rows = await sql`
    SELECT DISTINCT ON (rp.station_id)
      s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes,
      rp.played_at
    FROM recent_plays rp JOIN stations s ON s.id = rp.station_id
    WHERE ${owner}
    ORDER BY rp.station_id, rp.played_at DESC`;
  // Re-sort newest first after dedupe
  rows.sort(
    (a: any, b: any) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime()
  );
  return Response.json({ stations: rows.slice(0, 50) });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { userId, deviceId } = await getIdentity(request);
  const stationId = Number(body.stationId);
  if (!stationId) return Response.json({ error: 'stationId required' }, { status: 400 });

  if (userId) {
    await sql`INSERT INTO recent_plays (user_id, station_id) VALUES (${userId}, ${stationId})`;
  } else {
    await sql`INSERT INTO recent_plays (device_id, station_id) VALUES (${deviceId || 'anonymous'}, ${stationId})`;
  }
  return Response.json({ ok: true });
}
