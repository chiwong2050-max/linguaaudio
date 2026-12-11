import sql from '@/app/api/utils/sql';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const stationId = Number(body.stationId);
    if (!stationId) return Response.json({ error: 'stationId required' }, { status: 400 });
    await sql`INSERT INTO plays (station_id) VALUES (${stationId})`;
    await sql`UPDATE stations SET clickcount = clickcount + 1 WHERE id = ${stationId}`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
