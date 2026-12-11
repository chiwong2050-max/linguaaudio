import sql from '@/app/api/utils/sql';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { logAudit } from '../../utils/admin';

/**
 * One-time admin setup: the first signed-in user can become admin by providing
 * ADMIN_SETUP_SECRET. Documented in README.md ("Making yourself admin").
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return Response.json({ error: 'Sign in first' }, { status: 401 });
  }

  const secret = process.env.ADMIN_SETUP_SECRET || '';
  if (!secret) {
    return Response.json({ error: 'ADMIN_SETUP_SECRET is not configured' }, { status: 500 });
  }

  const body = await request.json().catch(() => ({}));
  if (String(body.secret || '') !== secret) {
    return Response.json({ error: 'Wrong secret' }, { status: 403 });
  }

  // Only works if there are no admins yet (one-time setup)
  const existing = await sql`SELECT COUNT(*)::int AS c FROM "user" WHERE role = 'admin'`;
  if ((existing[0]?.c || 0) > 0) {
    return Response.json(
      { error: 'An admin already exists. Change roles with SQL instead (see README).' },
      { status: 403 }
    );
  }

  await sql`UPDATE "user" SET role = 'admin' WHERE id = ${session.user.id}`;
  await logAudit('setup-first-admin', session.user.id);
  return Response.json({ ok: true });
}
