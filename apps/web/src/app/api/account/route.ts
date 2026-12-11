import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import sql from '@/app/api/utils/sql';

/** Download my data: returns everything stored for the signed-in user as JSON. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;

  const [user, favourites, recent, playlists] = await Promise.all([
    sql`SELECT id, name, email, image, "createdAt" FROM "user" WHERE id = ${userId}`,
    sql`SELECT station_id, created_at FROM favourites WHERE user_id = ${userId}`,
    sql`SELECT station_id, played_at FROM recent_plays WHERE user_id = ${userId}`,
    sql`SELECT id, name, share_code, is_public, show_owner_name, created_at FROM playlists WHERE owner_user_id = ${userId}`,
  ]);

  const playlistItems = await sql`
    SELECT pi.playlist_id, pi.station_id, pi.position, pi.added_at
    FROM playlist_items pi JOIN playlists p ON p.id = pi.playlist_id
    WHERE p.owner_user_id = ${userId}`;

  return Response.json(
    {
      exported_at: new Date().toISOString(),
      user: user[0] || null,
      favourites,
      recent_plays: recent,
      playlists,
      playlist_items: playlistItems,
    },
    {
      headers: {
        'Content-Disposition': 'attachment; filename="my-lenguaudio-data.json"',
      },
    }
  );
}

/** Delete my account and data: removes the user and all their rows. */
export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;

  // Playlist items cascade with playlists; favourites/recents cascade by user_id
  await sql`DELETE FROM playlist_items WHERE playlist_id IN (SELECT id FROM playlists WHERE owner_user_id = ${userId})`;
  await sql`DELETE FROM playlists WHERE owner_user_id = ${userId}`;
  await sql`DELETE FROM favourites WHERE user_id = ${userId}`;
  await sql`DELETE FROM recent_plays WHERE user_id = ${userId}`;
  await sql`DELETE FROM "account" WHERE "userId" = ${userId}`;
  await sql`DELETE FROM "session" WHERE "userId" = ${userId}`;
  await sql`DELETE FROM "user" WHERE id = ${userId}`;

  return Response.json({ ok: true });
}
