import sql from './sql';

/**
 * Radio Browser import helpers (server-side only).
 *
 * Design goals:
 * - Always send a clear User-Agent (Radio Browser asks for this).
 * - Timeouts on every fetch so a slow mirror can never hang a serverless function.
 * - Polite delay between batches.
 * - Import by country in batches, only keeping healthy stations
 *   (lastcheckok = 1 and a stream URL).
 * - Upsert on stationuuid so re-runs are safe.
 * - Track progress in import_runs.notes so an interrupted run can resume.
 */

export const RADIO_BROWSER_UA = 'LinguaAudio/1.0 (linguaaudio.com)';

const FETCH_TIMEOUT_MS = 15000;
const BATCH_DELAY_MS = 400; // polite delay between batches

export type ImportProgress = {
  country: string | null;
  offset: number;
  status: 'running' | 'complete';
};

export function parseProgress(notes: string | null): ImportProgress | null {
  if (!notes) return null;
  try {
    const p = JSON.parse(notes);
    if (typeof p.offset === 'number' && 'status' in p) return p;
    return null;
  } catch {
    return null;
  }
}

/** Pick a random active public server from the official Radio Browser server list. */
export async function pickRadioBrowserServer(): Promise<string> {
  const res = await fetch('https://all.api.radio-browser.info/json/servers', {
    headers: { 'User-Agent': RADIO_BROWSER_UA },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Radio Browser server list responded ${res.status}`);
  const servers = await res.json();
  const active = (Array.isArray(servers) ? servers : []).filter((s: any) => s?.url);
  if (!active.length) throw new Error('No Radio Browser servers available');
  const chosen = active[Math.floor(Math.random() * active.length)];
  return String(chosen.url).replace(/\/+$/, '');
}

async function fetchBatch(
  base: string,
  countrycode: string | null,
  offset: number,
  batchSize: number
): Promise<any[]> {
  const params = new URLSearchParams({
    limit: String(batchSize),
    offset: String(offset),
    hidebroken: 'true',
    order: 'votes',
    reverse: 'true',
  });
  if (countrycode) params.set('countrycode', countrycode);

  const res = await exportFetch(`${base}/json/stations/search?${params.toString()}`, {
    headers: { 'User-Agent': RADIO_BROWSER_UA },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Radio Browser responded ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/** Upsert a batch of stations. Returns per-batch counts. */
export async function upsertStations(stations: any[]): Promise<{
  added: number;
  updated: number;
  failed: number;
}> {
  let added = 0;
  let updated = 0;
  let failed = 0;

  for (const s of stations) {
    try {
      // Keep only healthy stations with a stream URL
      if (!s.stationuuid || !s.url_resolved || Number(s.lastcheckok) !== 1) continue;
      const slug = `${
        String(s.name || 'station')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 80) || 'station'
      }-${s.stationuuid.slice(0, 6)}`;

      const r = await sql`
        INSERT INTO stations (stationuuid, slug, name, url_resolved, homepage, favicon, country, countrycode, state, language, tags, codec, bitrate, votes, clickcount, lastcheckok)
        VALUES (${s.stationuuid}, ${slug}, ${s.name}, ${s.url_resolved}, ${s.homepage}, ${s.favicon}, ${s.country}, ${s.countrycode}, ${s.state}, ${s.language}, ${s.tags}, ${s.codec}, ${s.bitrate || 0}, ${s.votes || 0}, ${s.clickcount || 0}, ${s.lastcheckok})
        ON CONFLICT (stationuuid) DO UPDATE SET
          name = EXCLUDED.name, url_resolved = EXCLUDED.url_resolved, homepage = EXCLUDED.homepage,
          favicon = EXCLUDED.favicon, country = EXCLUDED.country, countrycode = EXCLUDED.countrycode,
          state = EXCLUDED.state, language = EXCLUDED.language, tags = EXCLUDED.tags,
          codec = EXCLUDED.codec, bitrate = EXCLUDED.bitrate, votes = EXCLUDED.votes,
          clickcount = EXCLUDED.clickcount, lastcheckok = EXCLUDED.lastcheckok
        RETURNING (xmax = 0) AS inserted`;
      if (r[0]?.inserted) added++;
      else updated++;
    } catch {
      failed++;
    }
  }

  return { added, updated, failed };
}

/** Rebuild the countries / languages / genres lookup tables from stations. */
export async function refreshLookupTables(): Promise<void> {
  await sql`DELETE FROM countries`;
  await sql`INSERT INTO countries (code, name, station_count)
    SELECT COALESCE(countrycode,''), COALESCE(country,'Unknown'), COUNT(*)
    FROM stations WHERE is_broken = false AND COALESCE(countrycode,'') <> ''
    GROUP BY countrycode, country`;

  await sql`DELETE FROM languages`;
  await sql`INSERT INTO languages (code, name, station_count)
    SELECT LOWER(TRIM(split_part(language, ',', 1))), TRIM(split_part(language, ',', 1)), COUNT(*)
    FROM stations WHERE is_broken = false AND COALESCE(language,'') <> ''
    GROUP BY TRIM(split_part(language, ',', 1))`;

  await sql`DELETE FROM genres`;
  await sql`INSERT INTO genres (tag, station_count)
    SELECT tag, COUNT(*) FROM (
      SELECT LOWER(TRIM(unnest(string_to_array(tags, ',')))) AS tag
      FROM stations WHERE is_broken = false AND COALESCE(tags,'') <> ''
    ) t WHERE tag <> '' GROUP BY tag ORDER BY COUNT(*) DESC`;
}

export type ImportOptions = {
  countrycode: string | null;
  batchSize?: number;
  /** Soft time budget in ms; the loop stops politely before the function limit. */
  timeBudgetMs?: number;
  /** Resume from this offset instead of 0. */
  startOffset?: number;
};

export type ImportResult = {
  added: number;
  updated: number;
  failed: number;
  offset: number;
  batches: number;
  complete: boolean;
};

/**
 * Import stations for one country (or all countries when countrycode is null)
 * in batches, respecting a time budget. Returns the final offset so a caller
 * can resume in a follow-up run if the budget ran out.
 */
export async function importByCountry(opts: ImportOptions): Promise<ImportResult> {
  const batchSize = Math.min(Math.max(opts.batchSize || 500, 50), 1000);
  const timeBudgetMs = opts.timeBudgetMs || 45000;
  const deadline = Date.now() + timeBudgetMs;

  let offset = opts.startOffset || 0;
  let added = 0;
  let updated = 0;
  let failed = 0;
  let batches = 0;
  let complete = false;

  const base = await pickRadioBrowserServer();

  while (Date.now() < deadline) {
    const batch = await fetchBatch(base, opts.countrycode, offset, batchSize);
    if (!batch.length) {
      complete = true;
      break;
    }
    const r = await upsertStations(batch);
    added += r.added;
    updated += r.updated;
    failed += r.failed;
    offset += batch.length;
    batches++;
    if (batch.length < batchSize) {
      complete = true;
      break;
    }
    await new Promise((res) => setTimeout(res, BATCH_DELAY_MS));
  }

  return { added, updated, failed, offset, batches, complete };
}

import { exportFetch as exportFetch } from "../../../lib/export-server-fetch";
