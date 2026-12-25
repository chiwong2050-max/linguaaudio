import { SITE_URL } from '@/lib/site';
import {
  getIndexableCountries,
  getIndexableGenres,
  getIndexableLanguages,
  getIndexableStations,
  getIndexableStories,
  getIndexablePodcasts,
} from '../../api/utils/seo';
import { allVideoPages, publishedSections, topicSlug, videoPagePath } from '@/lib/curatedVideos';

export const dynamic = 'force-dynamic';

const LIMIT = 5000;

function xmlEscape(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function urlEntry(loc: string, lastmod?: string) {
  return `  <url><loc>${xmlEscape(loc)}</loc>${lastmod ? `<lastmod>${new Date(lastmod).toISOString().split('T')[0]}</lastmod>` : ''}</url>`;
}

/** Per-type sitemap: /sitemap/[type].xml, split at 5000 URLs. */
export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }) {
  // Next.js passes the whole segment to a dynamic route, so "/sitemap/pages.xml"
  // arrives as "pages.xml". Strip a trailing ".xml" so both /sitemap/pages and
  // /sitemap/pages.xml resolve; an unknown type still falls through to the 404.
  const { type: rawType } = await params;
  const type = rawType.replace(/\.xml$/i, '');
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('p')) || 1);
  const offset = (page - 1) * LIMIT;

  let urls: { loc: string; lastmod?: string }[] = [];

  if (type === 'pages') {
    urls = [
      '',
      '/radio',
      '/genre',
      '/language',
      '/stories',
      '/podcasts',
      '/kindness',
      '/faq',
      '/about',
      '/accessibility',
      '/credits',
      '/contact',
      '/privacy',
      '/terms',
    ].map((p) => ({ loc: `${SITE_URL}${p || '/'}` }));
  } else if (type === 'countries') {
    const rows = await getIndexableCountries();
    urls = rows.map((r) => ({ loc: `${SITE_URL}/radio/${r.code.toLowerCase()}` }));
  } else if (type === 'genres') {
    const rows = await getIndexableGenres();
    urls = rows.map((r) => ({ loc: `${SITE_URL}/genre/${encodeURIComponent(r.tag)}` }));
  } else if (type === 'languages') {
    const rows = await getIndexableLanguages();
    urls = rows.map((r) => ({
      loc: `${SITE_URL}/language/${encodeURIComponent(r.name.toLowerCase().replace(/\s+/g, '-'))}`,
    }));
  } else if (type === 'videos') {
    // Populated hubs plus every curated video's own on-site SEO page.
    const topics = publishedSections();
    const pages = allVideoPages();
    urls =
      topics.length || pages.length
        ? [
            { loc: `${SITE_URL}/videos` },
            ...topics.map((s) => ({
              loc: `${SITE_URL}/videos/${topicSlug(s.language, s.topic)}`,
            })),
            ...pages.map((p) => ({
              loc: `${SITE_URL}${videoPagePath(p.video)}/`,
            })),
          ]
        : [];
  } else if (type === 'stations') {
    const rows = await getIndexableStations();
    urls = rows
      .slice(offset, offset + LIMIT)
      .map((r) => ({ loc: `${SITE_URL}/station/${r.slug}`, lastmod: r.updated_at }));
  } else if (type === 'stories') {
    const rows = await getIndexableStories();
    urls = rows
      .slice(offset, offset + LIMIT)
      .map((r) => ({ loc: `${SITE_URL}/stories/${r.slug}`, lastmod: r.created_at }));
  } else if (type === 'podcasts') {
    const rows = await getIndexablePodcasts();
    urls = rows
      .slice(offset, offset + LIMIT)
      .map((r) => ({ loc: `${SITE_URL}/podcasts/${r.slug}`, lastmod: r.created_at }));
  } else {
    return new Response('Not found', { status: 404 });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => urlEntry(u.loc, u.lastmod)).join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
