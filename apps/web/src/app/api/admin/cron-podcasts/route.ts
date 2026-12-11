import sql from '@/app/api/utils/sql';

const UA = 'LinguaAudio/1.0 (linguaaudio.com)';

/**
 * Protected cron endpoint for refreshing podcast feeds.
 *
 * Usage:
 *   curl -X POST "https://linguaaudio.com/api/admin/cron-podcasts" \
 *     -H "Authorization: Bearer $CRON_SECRET"
 *
 * Set CRON_SECRET in the project environment variables. Requests without the
 * correct token are rejected with 401.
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

  // Refresh the 50 most stale feeds
  const podcasts = await sql`
    SELECT id, slug, feed_url FROM podcasts
    WHERE feed_url IS NOT NULL AND feed_url <> '' AND explicit = false
    ORDER BY updated_at NULLS FIRST LIMIT 50`;

  let refreshed = 0;
  let failed = 0;
  for (const p of podcasts) {
    try {
      const res = await exportFetch(p.feed_url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(`feed responded ${res.status}`);
      const xml = await res.text();
      const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
      for (const item of items.slice(0, 50)) {
        const title = item.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
        const pubDate = item.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1]?.trim() || null;
        const duration =
          item.match(/<itunes:duration[^>]*>([\s\S]*?)<\/itunes:duration>/i)?.[1]?.trim() || null;
        const audioUrl = item.match(/<enclosure[^>]*url="([^"]+)"[^>]*>/i)?.[1] || null;
        if (!title || !audioUrl) continue;
        const guid =
          item.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i)?.[1]?.trim() || `${p.slug}-${title}`;
        const existing =
          await sql`SELECT id FROM podcast_episodes WHERE guid = ${guid} AND podcast_id = ${p.id}`;
        if (existing[0]) continue;
        const parts = duration ? duration.split(':').map(Number) : [];
        const seconds =
          parts.length === 3
            ? parts[0] * 3600 + parts[1] * 60 + parts[2]
            : parts.length === 2
              ? parts[0] * 60 + parts[1]
              : null;
        await sql`INSERT INTO podcast_episodes (podcast_id, title, audio_url, published_at, duration_seconds, guid)
          VALUES (${p.id}, ${title}, ${audioUrl}, ${pubDate ? new Date(pubDate) : null}, ${seconds}, ${guid})`;
      }
      await sql`UPDATE podcasts SET updated_at = NOW() WHERE id = ${p.id}`;
      refreshed++;
    } catch {
      failed++;
    }
  }

  return Response.json({ ok: true, refreshed, failed });
}

import { exportFetch as exportFetch } from "../../../../lib/export-server-fetch";
