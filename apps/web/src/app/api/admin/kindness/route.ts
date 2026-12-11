import sql from '@/app/api/utils/sql';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.body)
      return Response.json({ error: 'title and body required' }, { status: 400 });
    await sql`INSERT INTO kindness_notes (title, body, published) VALUES (${body.title}, ${body.body}, true)`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
