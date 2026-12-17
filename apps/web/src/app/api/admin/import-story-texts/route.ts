import sql from '@/app/api/utils/sql';
import { isStoryTextLang } from '@/lib/story-text';

/**
 * Import story transcript text from JSON. See docs/STORY-TEXTS.md.
 * Body: { "slug": "<story slug>", "texts": [ { chapter_number, lang, text, source } ] }
 * Auth: CRON_SECRET, as Bearer token or ?token=.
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
  const slug = typeof body.slug === 'string' ? body.slug : '';
  const texts: any[] = Array.isArray(body.texts) ? body.texts : [];
  if (!slug || texts.length === 0) {
    return Response.json({ error: 'Provide { slug, texts: [...] }' }, { status: 400 });
  }

  const rows = await sql`SELECT id FROM stories WHERE slug = ${slug} LIMIT 1`;
  const storyId = rows[0]?.id;
  if (!storyId) {
    return Response.json({ error: `No story with slug ${slug}` }, { status: 404 });
  }

  let saved = 0;
  let skipped = 0;
  for (const t of texts) {
    const text = typeof t?.text === 'string' ? t.text.trim() : '';
    const lang = typeof t?.lang === 'string' ? t.lang.trim().toLowerCase() : '';
    const chapter = Number.isFinite(Number(t?.chapter_number))
      ? Math.trunc(Number(t.chapter_number))
      : 0;
    const source = typeof t?.source === 'string' ? t.source : null;
    if (!text || !isStoryTextLang(lang)) {
      skipped++;
      continue;
    }
    await sql`
      INSERT INTO story_texts (story_id, chapter_number, lang, text, source)
      VALUES (${storyId}, ${chapter}, ${lang}, ${text}, ${source})
      ON CONFLICT (story_id, chapter_number, lang)
      DO UPDATE SET text = EXCLUDED.text, source = EXCLUDED.source, updated_at = NOW()`;
    saved++;
  }

  return Response.json({ ok: true, storyId, saved, skipped });
}
