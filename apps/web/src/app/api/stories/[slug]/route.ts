import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await sql`SELECT * FROM stories WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });
  const chapters =
    await sql`SELECT * FROM story_chapters WHERE story_id = ${rows[0].id} ORDER BY chapter_number`;
  return Response.json({ story: rows[0], chapters });
}
