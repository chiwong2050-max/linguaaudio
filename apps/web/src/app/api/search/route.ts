import sql from '@/app/api/utils/sql';
import { containsProfanity } from '../utils/validate';

/**
 * Unified search across stations, stories and podcasts.
 * - Keyword matching over names, tags, countries, languages (and titles/publishers/descriptions).
 * - Typo tolerance: each word matches as a substring, a prefix, a shortened stem
 *   (last character dropped, for plurals/typos), or a 3+ char prefix.
 * - Rude searches are detected and never echoed back.
 */

type Kind = 'stations' | 'stories' | 'podcasts';

/** Builds tolerant match conditions for one word against a set of columns. */
function wordConditions(word: string, columns: string[], values: any[]): string {
  const w = word.toLowerCase();
  const stem = w.length >= 4 ? w.slice(0, -1) : w; // tolerate typos/plurals at the end
  const prefix = w.length >= 3 ? w.slice(0, 3) : w; // short-prefix fallback
  const parts: string[] = [];
  for (const col of columns) {
    values.push(`%${w}%`);
    parts.push(`LOWER(COALESCE(${col}, '')) LIKE $${values.length}`);
    if (stem !== w) {
      values.push(`%${stem}%`);
      parts.push(`LOWER(COALESCE(${col}, '')) LIKE $${values.length}`);
    }
    values.push(`${prefix}%`);
    parts.push(`LOWER(COALESCE(${col}, '')) LIKE $${values.length}`);
  }
  return `(${parts.join(' OR ')})`;
}

function buildWhere(q: string, columns: string[], values: any[]): string {
  const words = q.trim().split(/\s+/).filter(Boolean).slice(0, 6);
  if (words.length === 0) return '1=1';
  // All words must match somewhere (AND), each word matching any column (OR)
  return words.map((w) => wordConditions(w, columns, values)).join(' AND ');
}

const SORTS: Record<string, Record<Kind, string>> = {
  popular: {
    stations: 'votes DESC, clickcount DESC',
    stories: 's.title ASC',
    podcasts: 'p.title ASC',
  },
  az: {
    stations: 'LOWER(name) ASC',
    stories: 'LOWER(s.title) ASC',
    podcasts: 'LOWER(p.title) ASC',
  },
  newest: {
    stations: 'created_at DESC',
    stories: 's.created_at DESC',
    podcasts: 'p.created_at DESC',
  },
};

const COLUMNS: Record<Kind, string[]> = {
  stations: ['name', 'tags', 'country', 'language', 'state'],
  stories: ['s.title', 's.author', 's.description', 's.language'],
  podcasts: ['p.title', 'p.publisher', 'p.description'],
};

const PER_PAGE = 24;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const kind = (searchParams.get('type') || 'stations') as Kind;
  const sort = searchParams.get('sort') || 'popular';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const countOnly = searchParams.get('countOnly') === '1';

  if (!q) {
    return Response.json({ total: 0, pages: 1, page: 1, results: [], blocked: false });
  }

  if (containsProfanity(q)) {
    // Friendly refusal — the rude text is never repeated back
    return Response.json({
      total: 0,
      pages: 1,
      page: 1,
      results: [],
      blocked: true,
    });
  }

  if (!['stations', 'stories', 'podcasts'].includes(kind)) {
    return Response.json({ error: 'Bad type' }, { status: 400 });
  }

  const values: any[] = [];
  const where = buildWhere(q, COLUMNS[kind], values);
  const orderBy = SORTS[sort]?.[kind] || SORTS.popular[kind];

  const countRows = await sql(
    `SELECT COUNT(*)::int AS c FROM ${kind === 'stations' ? 'stations' : kind === 'stories' ? 'stories s' : 'podcasts p'}
     WHERE ${kind === 'stations' ? 'is_broken = false AND ' : ''}${where}`,
    values
  );
  const total = countRows[0]?.c || 0;

  if (countOnly) {
    return Response.json({ total, blocked: false });
  }

  const offset = (page - 1) * PER_PAGE;
  let results: any[] = [];
  if (kind === 'stations') {
    results = await sql(
      `SELECT id, slug, name, favicon, country, countrycode, tags, bitrate, votes
       FROM stations WHERE is_broken = false AND ${where}
       ORDER BY ${orderBy} LIMIT ${PER_PAGE} OFFSET ${offset}`,
      values
    );
  } else if (kind === 'stories') {
    results = await sql(
      `SELECT s.id, s.slug, s.title, s.author, s.image_url, s.language,
              (SELECT COUNT(*) FROM story_chapters c WHERE c.story_id = s.id) AS chapter_count
       FROM stories s WHERE ${where}
       ORDER BY ${orderBy} LIMIT ${PER_PAGE} OFFSET ${offset}`,
      values
    );
  } else {
    results = await sql(
      `SELECT p.id, p.slug, p.title, p.publisher, p.artwork_url, p.description
       FROM podcasts p WHERE ${where}
       ORDER BY ${orderBy} LIMIT ${PER_PAGE} OFFSET ${offset}`,
      values
    );
  }

  return Response.json({
    results,
    total,
    page,
    perPage: PER_PAGE,
    pages: Math.max(1, Math.ceil(total / PER_PAGE)),
    blocked: false,
  });
}
