import sql from '@/app/api/utils/sql';
import { importByCountry, refreshLookupTables, parseProgress } from '../../utils/radio-browser';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const countrycode = body.countrycode ? String(body.countrycode).toUpperCase().slice(0, 2) : null;
  const batchSize = Number(body.batchSize) || 500;

  // Resume: reuse the most recent unfinished radio-browser run if there is one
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
        UPDATE import_runs SET finished_at = NOW(), added = ${result.added}, updated = ${result.updated},
        failed = ${result.failed}, notes = ${notes} WHERE id = ${runId}`;
    } else {
      // Budget ran out — keep finished_at NULL so the next call resumes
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
