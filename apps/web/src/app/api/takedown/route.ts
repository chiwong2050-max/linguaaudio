import sql from '@/app/api/utils/sql';

/**
 * Takedown requests hide the station immediately until reviewed by an admin.
 * The report is stored with type 'takedown' and status 'open'.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const stationId = Number(body.stationId);
    if (!stationId) return Response.json({ error: 'stationId required' }, { status: 400 });

    // Hide the station right away
    await sql`UPDATE stations SET is_broken = true WHERE id = ${stationId}`;

    await sql`INSERT INTO reports (station_id, type, message)
      VALUES (${stationId}, 'takedown', ${(body.message || 'Takedown requested via station page').slice(0, 2000)})`;

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
