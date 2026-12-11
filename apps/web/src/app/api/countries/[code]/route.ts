import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const rows =
    await sql`SELECT code, name FROM countries WHERE code = ${code.toUpperCase()} LIMIT 1`;
  if (!rows[0]) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ country: rows[0] });
}
