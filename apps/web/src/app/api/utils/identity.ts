import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import sql from './sql';

/**
 * Resolves the current identity for a request: a signed-in user (better-auth
 * session) or an anonymous device (x-device-id header). Used by favourites,
 * recent plays and playlists so both work with and without an account.
 */
export async function getIdentity(request: Request): Promise<{
  userId: string | null;
  deviceId: string | null;
}> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user?.id) {
      return { userId: session.user.id, deviceId: null };
    }
  } catch {
    // fall through to device identity
  }
  const deviceId = request.headers.get('x-device-id') || 'anonymous';
  return { userId: null, deviceId };
}

/** Merges device favourites into the user's account on first sign-in. */
export async function mergeDeviceData(deviceId: string, userId: string) {
  // Favourites: move device rows to the user, skipping ones already on the account
  const deviceFavs = await sql`
    SELECT station_id FROM favourites WHERE device_id = ${deviceId} AND user_id IS NULL`;
  for (const f of deviceFavs) {
    const existing = await sql`
      SELECT id FROM favourites WHERE user_id = ${userId} AND station_id = ${f.station_id}`;
    if (existing[0]) {
      await sql`DELETE FROM favourites WHERE device_id = ${deviceId} AND station_id = ${f.station_id} AND user_id IS NULL`;
    } else {
      await sql`
        UPDATE favourites SET user_id = ${userId}, device_id = NULL
        WHERE device_id = ${deviceId} AND station_id = ${f.station_id} AND user_id IS NULL`;
    }
  }

  // Recent plays: move device rows to the user
  await sql`
    UPDATE recent_plays SET user_id = ${userId}, device_id = NULL
    WHERE device_id = ${deviceId} AND user_id IS NULL`;

  // Playlists: move device-owned playlists to the user
  await sql`
    UPDATE playlists SET owner_user_id = ${userId}, owner_device_id = NULL
    WHERE owner_device_id = ${deviceId} AND owner_user_id IS NULL`;
}
