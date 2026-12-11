import sql from '@/app/api/utils/sql';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.type) return Response.json({ error: 'type required' }, { status: 400 });
    await sql`INSERT INTO reports (station_id, type, message)
      VALUES (${body.stationId ? Number(body.stationId) : null}, ${body.type}, ${(body.message || '').slice(0, 2000)})`;
    // "Not playing" reports raise the station's priority for the next health check
    if (body.type === 'not-playing' && body.stationId) {
      await sql`UPDATE stations SET last_checked_at = NULL WHERE id = ${Number(body.stationId)}`;
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
