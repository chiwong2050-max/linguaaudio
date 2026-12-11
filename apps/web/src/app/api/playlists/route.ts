import sql from '@/app/api/utils/sql';
import { getIdentity } from '../utils/identity';

const MAX_ITEMS = 50;
const MAX_PLAYLISTS = 20;

function makeShareCode() {
  return Math.random().toString(36).slice(2, 10);
}

async function getOwnedPlaylist(request: Request, playlistId: number) {
  const { userId, deviceId } = await getIdentity(request);
  const owner = userId
    ? sql`owner_user_id = ${userId}`
    : sql`owner_device_id = ${deviceId || 'anonymous'}`;
  const rows = await sql`
    SELECT * FROM playlists WHERE id = ${playlistId} AND ${owner} LIMIT 1`;
  return rows[0] || null;
}

/** GET: list my playlists (with item counts), or one playlist's items by ?id= */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (id) {
    const pl = await getOwnedPlaylist(request, id);
    if (!pl) return Response.json({ error: 'Not found' }, { status: 404 });
    const items = await sql`
      SELECT pi.id, pi.station_id, pi.position, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
      FROM playlist_items pi JOIN stations s ON s.id = pi.station_id
      WHERE pi.playlist_id = ${id} ORDER BY pi.position, pi.id`;
    return Response.json({ playlist: pl, items });
  }

  const { userId, deviceId } = await getIdentity(request);
  const owner = userId
    ? sql`owner_user_id = ${userId}`
    : sql`owner_device_id = ${deviceId || 'anonymous'}`;
  const rows = await sql`
    SELECT p.id, p.name, p.share_code, p.is_public, p.show_owner_name, p.created_at,
      (SELECT COUNT(*)::int FROM playlist_items pi WHERE pi.playlist_id = p.id) AS item_count
    FROM playlists p WHERE ${owner} ORDER BY p.created_at DESC`;
  return Response.json({ playlists: rows });
}

/** POST: create a playlist (optionally with a first station) */
export async function POST(request: Request) {
  const body = await request.json();
  const { userId, deviceId } = await getIdentity(request);
  const name = String(body.name || '')
    .trim()
    .slice(0, 80);
  if (!name) return Response.json({ error: 'name required' }, { status: 400 });

  const owner = userId
    ? sql`owner_user_id = ${userId}`
    : sql`owner_device_id = ${deviceId || 'anonymous'}`;
  const count = await sql`SELECT COUNT(*)::int AS c FROM playlists WHERE ${owner}`;
  if ((count[0]?.c || 0) >= MAX_PLAYLISTS) {
    return Response.json(
      { error: `You can have up to ${MAX_PLAYLISTS} playlists.` },
      { status: 400 }
    );
  }

  const created = await sql`
    INSERT INTO playlists (name, share_code, owner_user_id, owner_device_id, is_public)
    VALUES (${name}, ${makeShareCode()}, ${userId}, ${userId ? null : deviceId || 'anonymous'}, false)
    RETURNING *`;

  const stationId = Number(body.stationId);
  if (stationId) {
    await sql`INSERT INTO playlist_items (playlist_id, station_id, position)
      VALUES (${created[0].id}, ${stationId}, 0)`;
  }

  return Response.json({ playlist: created[0] });
}

/** PATCH: rename, toggle share, toggle show-owner-name, reorder or remove items */
export async function PATCH(request: Request) {
  const body = await request.json();
  const pl = await getOwnedPlaylist(request, Number(body.playlistId));
  if (!pl) return Response.json({ error: 'Not found' }, { status: 404 });

  if (body.name !== undefined) {
    const name = String(body.name).trim().slice(0, 80);
    if (!name) return Response.json({ error: 'name required' }, { status: 400 });
    await sql`UPDATE playlists SET name = ${name} WHERE id = ${pl.id}`;
  }
  if (body.isPublic !== undefined) {
    await sql`UPDATE playlists SET is_public = ${Boolean(body.isPublic)} WHERE id = ${pl.id}`;
  }
  if (body.showOwnerName !== undefined) {
    await sql`UPDATE playlists SET show_owner_name = ${Boolean(body.showOwnerName)} WHERE id = ${pl.id}`;
  }
  if (Array.isArray(body.order)) {
    // body.order is an array of playlist_item ids in the desired order
    for (let i = 0; i < body.order.length; i++) {
      await sql`UPDATE playlist_items SET position = ${i} WHERE id = ${Number(body.order[i])} AND playlist_id = ${pl.id}`;
    }
  }
  if (body.removeItemId) {
    await sql`DELETE FROM playlist_items WHERE id = ${Number(body.removeItemId)} AND playlist_id = ${pl.id}`;
  }
  if (body.addStationId) {
    const count =
      await sql`SELECT COUNT(*)::int AS c FROM playlist_items WHERE playlist_id = ${pl.id}`;
    if ((count[0]?.c || 0) >= MAX_ITEMS) {
      return Response.json(
        { error: `Playlists are limited to ${MAX_ITEMS} stations.` },
        { status: 400 }
      );
    }
    await sql`INSERT INTO playlist_items (playlist_id, station_id, position)
      VALUES (${pl.id}, ${Number(body.addStationId)}, ${count[0]?.c || 0})`;
  }

  return Response.json({ ok: true });
}

/** DELETE: remove a playlist and its items */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  const pl = await getOwnedPlaylist(request, id);
  if (!pl) return Response.json({ error: 'Not found' }, { status: 404 });
  await sql`DELETE FROM playlist_items WHERE playlist_id = ${id}`;
  await sql`DELETE FROM playlists WHERE id = ${id}`;
  return Response.json({ ok: true });
}
