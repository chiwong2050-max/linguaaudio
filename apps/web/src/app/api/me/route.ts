import sql from '@/app/api/utils/sql';
import { getIdentity, mergeDeviceData } from '../utils/identity';

/**
 * Returns the current identity: signed-in user (with library counts) or
 * anonymous device. On the first signed-in request, merges device data
 * (favourites, recents, playlists) into the account without duplicates.
 */
export async function GET(request: Request) {
  const { userId, deviceId } = await getIdentity(request);

  if (!userId) {
    return Response.json({ user: null, deviceId });
  }

  // One-time merge of device data into the account (idempotent)
  if (deviceId && deviceId !== 'anonymous') {
    await mergeDeviceData(deviceId, userId);
  }

  const userRows = await sql`
    SELECT id, name, email, image, role FROM "user" WHERE id = ${userId} LIMIT 1`;
  if (!userRows[0]) return Response.json({ user: null, deviceId });

  const counts = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM favourites WHERE user_id = ${userId}) AS favourites,
      (SELECT COUNT(*)::int FROM recent_plays WHERE user_id = ${userId}) AS recent,
      (SELECT COUNT(*)::int FROM playlists WHERE owner_user_id = ${userId}) AS playlists`;

  return Response.json({ user: userRows[0], counts: counts[0], deviceId });
}
