import sql from '@/app/api/utils/sql';
import { requireAdmin } from '../../utils/admin';

/**
 * Admin data: broken stations, reports, feedback, kindness suggestions,
 * audit log. Supports ?export=reports|feedback for CSV download.
 */
export async function GET(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.res;

  const { searchParams } = new URL(request.url);
  const exportType = searchParams.get('export');

  if (exportType === 'reports') {
    const rows = await sql`
      SELECT r.id, r.type, r.message, r.status, r.created_at, s.name AS station_name
      FROM reports r LEFT JOIN stations s ON s.id = r.station_id
      ORDER BY r.created_at DESC LIMIT 5000`;
    const csv = toCsv(rows, ['id', 'type', 'station_name', 'message', 'status', 'created_at']);
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="reports.csv"',
      },
    });
  }

  if (exportType === 'feedback') {
    const rows = await sql`
      SELECT id, page, type, message, contact, status, created_at
      FROM feedback ORDER BY created_at DESC LIMIT 5000`;
    const csv = toCsv(rows, ['id', 'page', 'type', 'message', 'contact', 'status', 'created_at']);
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="feedback.csv"',
      },
    });
  }

  const [broken, reports, feedback, suggestions, audit, featured] = await Promise.all([
    sql`SELECT id, name, slug, country, countrycode, fail_count, last_checked_at FROM stations WHERE is_broken = true ORDER BY fail_count DESC, name LIMIT 200`,
    sql`SELECT r.id, r.type, r.message, r.status, r.created_at, r.station_id, s.name AS station_name
        FROM reports r LEFT JOIN stations s ON s.id = r.station_id
        WHERE r.status = 'open' ORDER BY r.created_at DESC LIMIT 100`,
    sql`SELECT id, page, type, message, contact, status, created_at FROM feedback ORDER BY created_at DESC LIMIT 100`,
    sql`SELECT id, idea, created_at FROM kindness_suggestions ORDER BY created_at DESC LIMIT 100`,
    sql`SELECT id, action, detail, created_at FROM audit_log ORDER BY created_at DESC LIMIT 100`,
    sql`SELECT id, name, slug, country, is_featured FROM stations WHERE is_featured = true ORDER BY name LIMIT 100`,
  ]);

  return Response.json({ broken, reports, feedback, suggestions, audit, featured });
}

function toCsv(rows: any[], columns: string[]): string {
  const escape = (v: any) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.join(',');
  const body = rows.map((r) => columns.map((c) => escape(r[c])).join(',')).join('\n');
  return `${header}\n${body}`;
}
