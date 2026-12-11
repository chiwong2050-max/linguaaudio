import sql from '@/app/api/utils/sql';

export async function GET() {
  const rows = await sql`SELECT * FROM import_runs ORDER BY started_at DESC LIMIT 10`;
  return Response.json({ runs: rows });
}
