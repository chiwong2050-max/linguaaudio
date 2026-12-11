import sql from '@/app/api/utils/sql';
import { getIdentity } from '../utils/identity';

const PER_PAGE = 24;

/** Unified library endpoint: ?tab=favourites|recent|playlists&page=N */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tab = searchParams.get('tab') || 'favourites';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const offset = (page - 1) * PER_PAGE;

  const { userId, deviceId } = await getIdentity(request);
  const favOwner = userId
    ? sql`f.user_id = ${userId}`
    : sql`f.device_id = ${deviceId || 'anonymous'}`;
  const recentOwner = userId
    ? sql`rp.user_id = ${userId}`
    : sql`rp.device_id = ${deviceId || 'anonymous'}`;
  const plOwner = userId
    ? sql`p.owner_user_id = ${userId}`
    : sql`p.owner_device_id = ${deviceId || 'anonymous'}`;

  if (tab === 'favourites') {
    const count = await sql`
      SELECT COUNT(*)::int AS c FROM favourites f WHERE ${favOwner}`;
    const stations = await sql`
      SELECT s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
      FROM favourites f JOIN stations s ON s.id = f.station_id
      WHERE ${favOwner} ORDER BY f.created_at DESC LIMIT ${PER_PAGE} OFFSET ${offset}`;
    return Response.json({ stations, total: count[0]?.c || 0 });
  }

  if (tab === 'recent') {
    const count = await sql`
      SELECT COUNT(DISTINCT station_id)::int AS c FROM recent_plays rp WHERE ${recentOwner}`;
    const stations = await sql`
      SELECT DISTINCT ON (rp.station_id)
        s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes,
        rp.played_at
      FROM recent_plays rp JOIN stations s ON s.id = rp.station_id
      WHERE ${recentOwner}
      ORDER BY rp.station_id, rp.played_at DESC`;
    stations.sort(
      (a: any, b: any) =>
        new Date(b.played_at).getTime() - new Date(a.played_at).getTime()
    );
    return Response.json({
      stations: stations.slice(offset, offset + PER_PAGE),
      total: count[0]?.c || 0,
    });
  }

  if (tab === 'playlists') {
    const count = await sql`SELECT COUNT(*)::int AS c FROM playlists p WHERE ${plOwner}`;
    const playlists = await sql`
      SELECT p.id, p.name, p.share_code, p.is_public, p.show_owner_name, p.created_at,
        (SELECT COUNT(*)::int FROM playlist_items pi WHERE pi.playlist_id = p.id) AS item_count
      FROM playlists p WHERE ${plOwner} ORDER BY p.created_at DESC LIMIT ${PER_PAGE} OFFSET ${offset}`;
    return Response.json({ playlists, total: count[0]?.c || 0 });
  }

  return Response.json({ error: 'Bad tab' }, { status: 400 });
}
