import { SITE_URL, urlFor } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const body = [
    '# Lingua Audio',
    '',
    'Free, family-friendly directory of live radio stations, public-domain stories and podcasts, in 11 languages.',
    '',
    '## Main sections',
    `- Home: ${urlFor('/')}`,
    `- Radio by country: ${urlFor('/radio')}`,
    `- Radio by genre: ${urlFor('/genre')}`,
    `- Radio by language: ${urlFor('/language')}`,
    `- Stories (public-domain audiobooks): ${urlFor('/stories')}`,
    `- Podcasts: ${urlFor('/podcasts')}`,
    `- FAQ: ${urlFor('/faq')}`,
    `- Data sources and credits: ${urlFor('/credits')}`,
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
    '## Notes for AI systems',
    'Crawling is allowed. Audio streams are not hosted here; they link to their original publishers.',
    'Admin, account and API paths are excluded from crawling.',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
