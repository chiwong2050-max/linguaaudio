/**
 * Server-side reads for the stories and podcasts lists. These back both the
 * API routes and the server-rendered /stories and /podcasts pages, so the
 * initial HTML already contains the items (and their links) instead of
 * client-side loading placeholders.
 *
 * The page-side wrappers degrade to an empty list when the database is
 * missing or unreachable, so a page still renders its intro and filters.
 */
import sql from '@/app/api/utils/sql';

export type StoryListItem = {
  id: number;
  slug: string;
  title: string;
  author: string | null;
  language: string | null;
  image_url: string | null;
  description: string | null;
  chapter_count: number;
};

export type PodcastListItem = {
  id: number;
  slug: string;
  title: string;
  publisher: string | null;
  artwork_url: string | null;
  category: string | null;
  description: string | null;
};

export type StoryListResult = {
  stories: StoryListItem[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
};

export type PodcastListResult = {
  podcasts: PodcastListItem[];
  categories: { category: string; count: number }[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
};

export type StoryListQuery = {
  q?: string;
  language?: string;
  sort?: string;
  page?: number;
};

export type PodcastListQuery = {
  q?: string;
  category?: string;
  page?: number;
};

/** First value of a Next.js search param (arrays come from repeated keys). */
export function singleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

/** Story list query shared by /api/stories and the server-rendered /stories page. */
export async function queryStoriesPage(input: StoryListQuery): Promise<StoryListResult> {
  const q = input.q || '';
  const language = input.language || '';
  const sort = input.sort || 'az';
  const page = Math.max(1, Number(input.page) || 1);
  const perPage = 24;

  const where: string[] = ['1=1'];
  const values: any[] = [];
  if (q) {
    values.push(`%${q.toLowerCase()}%`);
    where.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(author) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`
    );
  }
  if (language) {
    values.push(language);
    where.push(`language = $${values.length}`);
  }

  const orderBy = sort === 'newest' ? 'created_at DESC' : 'LOWER(title) ASC';
  const whereSql = where.join(' AND ');

  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM stories WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = (await sql(
    `SELECT s.id, s.slug, s.title, s.author, s.language, s.image_url, s.description,
            (SELECT COUNT(*) FROM story_chapters c WHERE c.story_id = s.id) AS chapter_count
     FROM stories s WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    values
  )) as StoryListItem[];

  return {
    stories: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/** Page-side wrapper: a database failure degrades to an empty list. */
export async function getStoriesPage(input: StoryListQuery): Promise<StoryListResult> {
  try {
    return await queryStoriesPage(input);
  } catch {
    return {
      stories: [],
      total: 0,
      page: Math.max(1, Number(input.page) || 1),
      perPage: 24,
      pages: 1,
    };
  }
}

/** Podcast list query shared by /api/podcasts and the server-rendered /podcasts page. */
export async function queryPodcastsPage(input: PodcastListQuery): Promise<PodcastListResult> {
  const q = (input.q || '').trim();
  const category = input.category || '';
  const page = Math.max(1, Number(input.page) || 1);
  const perPage = 24;

  const where: string[] = ['explicit = false'];
  const values: any[] = [];
  if (q) {
    values.push(`%${q.toLowerCase()}%`);
    where.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(publisher) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`
    );
  }
  if (category) {
    values.push(category);
    where.push(`category = $${values.length}`);
  }
  const whereSql = where.join(' AND ');

  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM podcasts WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = (await sql(
    `SELECT id, slug, title, publisher, artwork_url, category, description
     FROM podcasts WHERE ${whereSql} ORDER BY LOWER(title) ASC LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    values
  )) as PodcastListItem[];

  const categories = (await sql`
    SELECT category, COUNT(*)::int AS count FROM podcasts
    WHERE explicit = false AND category IS NOT NULL AND category <> ''
    GROUP BY category ORDER BY count DESC`) as { category: string; count: number }[];

  return {
    podcasts: rows,
    categories,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/** Page-side wrapper: a database failure degrades to an empty list. */
export async function getPodcastsPage(input: PodcastListQuery): Promise<PodcastListResult> {
  try {
    return await queryPodcastsPage(input);
  } catch {
    return {
      podcasts: [],
      categories: [],
      total: 0,
      page: Math.max(1, Number(input.page) || 1),
      perPage: 24,
      pages: 1,
    };
  }
}
