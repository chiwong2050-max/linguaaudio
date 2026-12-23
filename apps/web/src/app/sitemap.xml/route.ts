import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** Sitemap index pointing at the per-type sitemap files. */
export async function GET() {
  const types = [
    'pages',
    'videos',
    'stations',
    'countries',
    'genres',
    'languages',
    'stories',
    'podcasts',
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${types.map((t) => `  <sitemap><loc>${SITE_URL}/sitemap/${t}.xml</loc></sitemap>`).join('\n')}
</sitemapindex>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
