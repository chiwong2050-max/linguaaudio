import sql from '@/app/api/utils/sql';
import { importByCountry, refreshLookupTables, parseProgress } from '@/app/api/utils/radio-browser';

/**
 * Protected cron endpoint for the weekly refresh.
 *
 * Usage (documented for running on your own server later):
 *
 *   curl -X POST "https://linguaaudio.com/api/admin/cron-import" \
 *     -H "Authorization: Bearer $CRON_SECRET" \
 *     -H "Content-Type: application/json" \
 *     -d '{"countrycode":"AU"}'
 *
 * Or with a query parameter:
 *
 *   curl -X POST "https://linguaaudio.com/api/admin/cron-import?token=$CRON_SECRET&countrycode=AU"
 *
 * Set CRON_SECRET in the project environment variables. Requests without the
 * correct token are rejected with 401. Omit countrycode to import across all
 * countries. If a previous run did not finish (time budget ran out), this
 * endpoint resumes it from where it stopped.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const header = request.headers.get('authorization') || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : '';
  const token = bearer || url.searchParams.get('token') || '';
  const secret = process.env.CRON_SECRET || '';

  if (!secret) {
    return Response.json({ error: 'CRON_SECRET is not configured' }, { status: 500 });
  }
  if (token !== secret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const countrycode = body.countrycode ? String(body.countrycode).toUpperCase().slice(0, 2) : null;
  const batchSize = Number(body.batchSize) || 500;

  // Resume an unfinished run if one exists
  const previous = await sql`
    SELECT id, notes FROM import_runs
    WHERE source = 'radio-browser' AND finished_at IS NULL
    ORDER BY started_at DESC LIMIT 1`;

  let runId: number;
  let startOffset = 0;
  if (previous[0]) {
    runId = previous[0].id;
    const progress = parseProgress(previous[0].notes);
    if (progress) startOffset = progress.offset;
  } else {
    const run = await sql`
      INSERT INTO import_runs (source, notes)
      VALUES ('radio-browser', ${JSON.stringify({ country: countrycode, offset: 0, status: 'running' })})
      RETURNING id`;
    runId = run[0].id;
  }

  try {
    const result = await importByCountry({
      countrycode,
      batchSize,
      startOffset,
      timeBudgetMs: 45000,
    });

    await refreshLookupTables();

    const notes = JSON.stringify({
      country: countrycode,
      offset: result.offset,
      status: result.complete ? 'complete' : 'running',
    });

    if (result.complete) {
      await sql`
        UPDATE import_runs SET finished_at = NOW(), added = added + ${result.added}, updated = updated + ${result.updated},
        failed = failed + ${result.failed}, notes = ${notes} WHERE id = ${runId}`;
    } else {
      await sql`
        UPDATE import_runs SET added = added + ${result.added}, updated = updated + ${result.updated},
        failed = failed + ${result.failed}, notes = ${notes} WHERE id = ${runId}`;
    }

    return Response.json({ ok: true, ...result });
  } catch (e: any) {
    await sql`
      UPDATE import_runs SET notes = ${String(e.message).slice(0, 500)} WHERE id = ${runId}`;
    return Response.json({ error: e.message }, { status: 500 });
  }
}
