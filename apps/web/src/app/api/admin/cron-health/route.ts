import sql from '@/app/api/utils/sql';

const UA = 'LinguaAudio/1.0 (linguaaudio.com)';
const BATCH = 25;
const TIMEOUT_MS = 4000;
const FAIL_LIMIT = 3;

/**
 * Protected cron: samples stations oldest-checked first, small batches, short
 * timeouts. At most 1 request per host per minute. After 3 consecutive
 * failures a station is marked broken and hidden until a later check passes.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const header = request.headers.get('authorization') || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : '';
  const token = bearer || url.searchParams.get('token') || '';
  const secret = process.env.CRON_SECRET || '';

  if (!secret) return Response.json({ error: 'CRON_SECRET is not configured' }, { status: 500 });
  if (token !== secret) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Oldest checked first; NULL (never checked) sorts first
  const stations = await sql`
    SELECT id, url_resolved, homepage, fail_count, is_broken
    FROM stations
    WHERE url_resolved IS NOT NULL AND url_resolved <> ''
    ORDER BY last_checked_at ASC NULLS FIRST
    LIMIT ${BATCH}`;

  // Rate limit: at most 1 request per host per minute
  const hostLastSeen = new Map<string, number>();
  const now = Date.now();
  let checked = 0;
  let passed = 0;
  let failed = 0;
  let skippedRateLimit = 0;

  for (const s of stations) {
    let host = '';
    try {
      host = new URL(s.url_resolved).host;
    } catch {
      continue;
    }
    const last = hostLastSeen.get(host) || 0;
    if (now - last < 60000) {
      skippedRateLimit++;
      continue;
    }
    hostLastSeen.set(host, now);

    const ok = await probe(s.url_resolved);
    checked++;
    if (ok) {
      passed++;
      await sql`
        UPDATE stations SET last_checked_at = NOW(), fail_count = 0, is_broken = false
        WHERE id = ${s.id}`;
    } else {
      failed++;
      const nextFail = (s.fail_count || 0) + 1;
      await sql`
        UPDATE stations SET last_checked_at = NOW(), fail_count = ${nextFail},
          is_broken = ${nextFail >= FAIL_LIMIT}
        WHERE id = ${s.id}`;
    }
  }

  return Response.json({ ok: true, checked, passed, failed, skippedRateLimit });
}

/** HEAD first, fall back to a tiny ranged GET; short timeout. */
async function probe(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await exportFetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': UA, Range: 'bytes=0-1' },
      signal: controller.signal,
    });
    if (res.ok) return true;
    // Some stream servers reject HEAD — try a tiny GET
    const get = await exportFetch(url, {
      headers: { 'User-Agent': UA, Range: 'bytes=0-1' },
      signal: controller.signal,
    });
    return get.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

import { exportFetch as exportFetch } from "../../../../lib/export-server-fetch";
