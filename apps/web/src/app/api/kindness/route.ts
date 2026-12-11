import sql from '@/app/api/utils/sql';

/** GET: published notes in admin-chosen order + today's rotating kind idea. */
export async function GET() {
  const rows = await sql`
    SELECT id, title, body, sort_order FROM kindness_notes
    WHERE published = true ORDER BY sort_order ASC, created_at DESC LIMIT 50`;

  // Rotate daily: pick one note based on the day of the year
  const doy = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const todaysIdea = rows.length > 0 ? rows[doy % rows.length] : null;

  return Response.json({ notes: rows, todaysIdea });
}

/** POST: a visitor suggests a kind idea (goes to admin for review). */
export async function POST(request: Request) {
  const body = await request.json();
  const idea = String(body.idea || '')
    .trim()
    .slice(0, 500);
  if (!idea) return Response.json({ error: 'idea required' }, { status: 400 });
  await sql`INSERT INTO kindness_suggestions (idea) VALUES (${idea})`;
  return Response.json({ ok: true });
}
