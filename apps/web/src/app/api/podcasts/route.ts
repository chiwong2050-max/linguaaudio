import sql from '@/app/api/utils/sql';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const PER_PAGE = 24;

  const where: string[] = ['explicit = false'];
  const values: any[] = [];
  if (q) {
    values.push(`%${q.toLowerCase()}%`);
    where.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(publisher) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`
    );
  }
  if (category) {
    values.push(category);
    where.push(`category = $${values.length}`);
  }
  const whereSql = where.join(' AND ');

  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM podcasts WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = await sql(
    `SELECT id, slug, title, publisher, artwork_url, category FROM podcasts WHERE ${whereSql} ORDER BY LOWER(title) ASC LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
    values
  );

  const categories = await sql`
    SELECT category, COUNT(*)::int AS count FROM podcasts WHERE explicit = false AND category IS NOT NULL AND category <> '' GROUP BY category ORDER BY count DESC`;

  return Response.json({
    podcasts: rows,
    categories,
    total,
    page,
    perPage: PER_PAGE,
    pages: Math.max(1, Math.ceil(total / PER_PAGE)),
  });
}
