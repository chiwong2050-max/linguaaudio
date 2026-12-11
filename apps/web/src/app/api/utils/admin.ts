import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import sql from '@/app/api/utils/sql';

/** Requires the signed-in user to have role = 'admin'. */
export async function requireAdmin(): Promise<
  { ok: true; userId: string } | { ok: false; res: Response }
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { ok: false, res: Response.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  const rows = await sql`SELECT role FROM "user" WHERE id = ${session.user.id} LIMIT 1`;
  if (rows[0]?.role !== 'admin') {
    return { ok: false, res: Response.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  return { ok: true, userId: session.user.id };
}

export async function logAudit(action: string, detail?: string) {
  await sql`INSERT INTO audit_log (action, detail) VALUES (${action}, ${detail || null})`;
}
