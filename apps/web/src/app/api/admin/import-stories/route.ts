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

/** Family-friendly guard: skip books with adult-flagged genres or explicit titles. */
const BLOCKED_GENRES = ['erotica', 'adult', 'sex', 'nudity'];
const BLOCKED_TITLE_WORDS = ['sex', 'erotic', 'porn', 'nude', 'lust'];

function isFamilyFriendly(title: string, genres: string[]): boolean {
  const t = title.toLowerCase();
  if (BLOCKED_TITLE_WORDS.some((w) => t.includes(w))) return false;
  return !genres.some((g) => BLOCKED_GENRES.some((b) => g.toLowerCase().includes(b)));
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
  const limit = Math.min(Number(body.limit) || 40, 100);
  const language = body.language ? String(body.language) : '';
  const genre = body.genre ? String(body.genre) : '';

  const run = await sql`INSERT INTO import_runs (source) VALUES ('librivox') RETURNING id`;
  try {
    // LibriVox public API: /api/feed/audiobooks supports language and genre filters
    const params = new URLSearchParams({ format: 'json', limit: String(limit) });
    if (language) params.set('language', language);
    if (genre) params.set('genre', genre);
    const res = await exportFetch(`https://librivox.org/api/feed/audiobooks?${params}`, {
      headers: { 'User-Agent': UA },
    });
    if (!res.ok) throw new Error(`librivox responded ${res.status}`);
    const data = await res.json();
    const books = Array.isArray(data) ? data : data.books || [];
    let added = 0;
    let skipped = 0;

    for (const b of books) {
      try {
        if (!b.title) continue;
        const genres: string[] = Array.isArray(b.genres)
          ? b.genres.map((g: any) => (typeof g === 'string' ? g : g?.name || ''))
          : [];
        if (!isFamilyFriendly(b.title, genres)) {
          skipped++;
          continue;
        }
        const slug = `${slugify(b.title)}-${b.id}`;
        const existing = await sql`SELECT id FROM stories WHERE librovox_id = ${String(b.id)}`;
        if (existing[0]) continue;
        const rows = await sql`
          INSERT INTO stories (librovox_id, slug, title, author, language, description, image_url, source_url)
          VALUES (${String(b.id)}, ${slug}, ${b.title}, ${b.author || 'Unknown'}, ${b.language || 'English'}, ${b.description || ''}, ${b.image_url || ''}, ${b.url || `https://librivox.org/${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`})
          RETURNING id`;
        const storyId = rows[0].id;

        // Fetch chapters with real audio URLs
        const chRes = await exportFetch(`https://librivox.org/api/feed/audiobooks/${b.id}?format=json`, {
          headers: { 'User-Agent': UA },
        });
        if (chRes.ok) {
          const detail = await chRes.json();
          const book = Array.isArray(detail) ? detail[0] : detail;
          const sections = book?.sections || [];
          for (let i = 0; i < sections.length; i++) {
            const sec = sections[i];
            if (!sec.file_name && !sec.readers?.length) continue;
            const audioUrl = sec.file_name
              ? `https://archive.org/download/${b.id}/${sec.file_name}`
              : null;
            await sql`INSERT INTO story_chapters (story_id, chapter_number, title, audio_url, duration_seconds)
              VALUES (${storyId}, ${i + 1}, ${sec.title || `Chapter ${i + 1}`}, ${audioUrl}, ${sec.playtime ? Number(sec.playtime) : null})`;
          }
        }
        added++;
      } catch {
        // skip failed book
      }
    }

    await sql`UPDATE import_runs SET finished_at = NOW(), added = ${added}, notes = ${`skipped ${skipped} non-family-friendly`} WHERE id = ${run[0].id}`;
    return Response.json({ ok: true, added, skipped });
  } catch (e: any) {
    await sql`UPDATE import_runs SET finished_at = NOW(), notes = ${String(e.message).slice(0, 500)} WHERE id = ${run[0].id}`;
    return Response.json({ error: e.message }, { status: 500 });
  }
}

import { exportFetch as exportFetch } from "../../../../lib/export-server-fetch";
