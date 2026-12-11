import sql from '@/app/api/utils/sql';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const language = searchParams.get('language') || '';
  const sort = searchParams.get('sort') || 'az';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const PER_PAGE = 24;

  const where: string[] = ['1=1'];
  const values: any[] = [];
  if (q) {
    values.push(`%${q.toLowerCase()}%`);
    where.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(author) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`
    );
  }
  if (language) {
    values.push(language);
    where.push(`language = $${values.length}`);
  }

  const orderBy = sort === 'newest' ? 'created_at DESC' : 'LOWER(title) ASC';
  const whereSql = where.join(' AND ');

  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM stories WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = await sql(
    `SELECT s.id, s.slug, s.title, s.author, s.language, s.image_url,
            (SELECT COUNT(*) FROM story_chapters c WHERE c.story_id = s.id) AS chapter_count
     FROM stories s WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
    values
  );
  return Response.json({
    stories: rows,
    total,
    page,
    perPage: PER_PAGE,
    pages: Math.max(1, Math.ceil(total / PER_PAGE)),
  });
}
