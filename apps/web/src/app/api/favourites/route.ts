import sql from '@/app/api/utils/sql';
import { getIdentity } from '../utils/identity';

export async function GET(request: Request) {
  const { userId, deviceId } = await getIdentity(request);
  const owner = userId ? sql`f.user_id = ${userId}` : sql`f.device_id = ${deviceId || 'anonymous'}`;
  const rows = await sql`
    SELECT s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
    FROM favourites f JOIN stations s ON s.id = f.station_id
    WHERE ${owner}
    ORDER BY f.created_at DESC`;
  return Response.json({ stations: rows });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { userId, deviceId } = await getIdentity(request);
  const stationId = Number(body.stationId);
  if (!stationId) return Response.json({ error: 'stationId required' }, { status: 400 });

  const owner = userId ? sql`user_id = ${userId}` : sql`device_id = ${deviceId || 'anonymous'}`;
  const existing = await sql`
    SELECT id FROM favourites WHERE ${owner} AND station_id = ${stationId}`;
  if (existing[0]) {
    await sql`DELETE FROM favourites WHERE id = ${existing[0].id}`;
    return Response.json({ favourited: false });
  }
  if (userId) {
    await sql`INSERT INTO favourites (user_id, station_id) VALUES (${userId}, ${stationId})`;
  } else {
    await sql`INSERT INTO favourites (device_id, station_id) VALUES (${deviceId || 'anonymous'}, ${stationId})`;
  }
  return Response.json({ favourited: true });
}
