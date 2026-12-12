import sql from '@/app/api/utils/sql';

const UA = 'LinguaAudio/1.0 (linguaaudio.com)';

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'item'
  );
}

/** Parse an RSS/podcast feed and extract episode entries. */
function parseFeed(xml: string) {
  const episodes: {
    title: string;
    pubDate: string | null;
    duration: string | null;
    audioUrl: string | null;
  }[] = [];
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const item of items.slice(0, 100)) {
    const title = item.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
    const pubDate = item.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1]?.trim() || null;
    const duration =
      item.match(/<itunes:duration[^>]*>([\s\S]*?)<\/itunes:duration>/i)?.[1]?.trim() || null;
    const enclosure = item.match(/<enclosure[^>]*url="([^"]+)"[^>]*>/i)?.[1] || null;
    if (title) episodes.push({ title, pubDate, duration, audioUrl: enclosure });
  }
  return episodes;
}

function durationToSeconds(d: string | null): number | null {
  if (!d) return null;
  const parts = d.split(':').map(Number);
  if (parts.some(Number.isNaN)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0];
}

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
  const feedUrl = String(body.feedUrl || '').trim();
  const term = body.term ? String(body.term) : '';

  if (!feedUrl && !term) {
    return Response.json({ error: 'feedUrl or term required' }, { status: 400 });
  }

  const run = await sql`INSERT INTO import_runs (source) VALUES ('itunes-podcasts') RETURNING id`;

  try {
    let shows: any[] = [];

    if (feedUrl) {
      // Import a single show by its public RSS feed
      const feedRes = await exportFetch(feedUrl, { headers: { 'User-Agent': UA } });
      if (!feedRes.ok) throw new Error(`feed responded ${feedRes.status}`);
      const xml = await feedRes.text();
      const title = xml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || 'Untitled show';
      const publisher =
        xml.match(/<itunes:author[^>]*>([\s\S]*?)<\/itunes:author>/i)?.[1]?.trim() || 'Unknown';
      const description =
        xml.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1]?.trim() || '';
      const artwork = xml.match(/<itunes:image[^>]*href="([^"]+)"[^>]*>/i)?.[1] || '';
      const explicit = /<itunes:explicit>\s*yes\s*<\/itunes:explicit>/i.test(xml);
      const category = xml.match(/<itunes:category[^>]*text="([^"]+)"[^>]*>/i)?.[1] || '';

      const slug = `${slugify(title)}-${Date.now().toString(36)}`;
      const existing = await sql`SELECT id FROM podcasts WHERE slug = ${slug}`;
      if (existing[0]) {
        return Response.json({ ok: true, added: 0, note: 'Show already imported' });
      }
      const rows = await sql`
        INSERT INTO podcasts (slug, title, publisher, artwork_url, feed_url, description, source_url, category, explicit)
        VALUES (${slug}, ${title}, ${publisher}, ${artwork}, ${feedUrl}, ${description}, ${feedUrl}, ${category}, ${explicit})
        RETURNING id`;
      const podcastId = rows[0].id;

      const episodes = parseFeed(xml);
      for (let i = 0; i < episodes.length; i++) {
        const ep = episodes[i];
        await sql`INSERT INTO podcast_episodes (podcast_id, title, audio_url, published_at, duration_seconds, guid)
          VALUES (${podcastId}, ${ep.title}, ${ep.audioUrl}, ${ep.pubDate ? new Date(ep.pubDate) : null}, ${durationToSeconds(ep.duration)}, ${`${slug}-${i}`})`;
      }
      shows = [{ title, added: episodes.length }];
    } else {
      // Search iTunes and import matching shows
      const res = await exportFetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=podcast&limit=25`,
        { headers: { 'User-Agent': UA } }
      );
      if (!res.ok) throw new Error(`itunes responded ${res.status}`);
      const data = await res.json();

      for (const p of data.results || []) {
        try {
          if (!p.trackName || !p.feedUrl) continue;
          if (p.trackExplicitness === 'explicit') continue; // hide explicit shows
          const slug = `${slugify(p.trackName)}-${p.collectionId || p.trackId}`;
          const existing = await sql`SELECT id FROM podcasts WHERE slug = ${slug}`;
          if (existing[0]) continue;
          await sql`
            INSERT INTO podcasts (slug, title, publisher, artwork_url, feed_url, description, source_url, itunes_id, category, explicit)
            VALUES (${slug}, ${p.trackName}, ${p.artistName || 'Unknown'}, ${p.artworkUrl600 || p.artworkUrl100 || ''}, ${p.feedUrl}, ${p.description || ''}, ${p.trackViewUrl || ''}, ${String(p.collectionId || p.trackId || '')}, ${p.primaryGenreName || ''}, false)`;
          shows.push({ title: p.trackName });
        } catch {
          // skip
        }
      }
    }

    const added = shows.length;
    await sql`UPDATE import_runs SET finished_at = NOW(), added = ${added} WHERE id = ${run[0].id}`;
    return Response.json({ ok: true, added, shows });
  } catch (e: any) {
    await sql`UPDATE import_runs SET finished_at = NOW(), notes = ${String(e.message).slice(0, 500)} WHERE id = ${run[0].id}`;
    return Response.json({ error: e.message }, { status: 500 });
  }
}

import { exportFetch as exportFetch } from "../../../../lib/export-server-fetch";
