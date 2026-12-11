import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await sql`SELECT * FROM podcasts WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });
  const episodes =
    await sql`SELECT * FROM podcast_episodes WHERE podcast_id = ${rows[0].id} ORDER BY published_at DESC LIMIT 50`;
  return Response.json({ podcast: rows[0], episodes });
}
