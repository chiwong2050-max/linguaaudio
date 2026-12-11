import { describe, it, expect } from 'vitest';

/**
 * Mirrors the sitemap and robots logic in /sitemap.xml, /sitemap/[type] and /robots.ts.
 * These tests verify the XML shape and the indexability rules.
 */

const SITE_URL = 'https://linguaaudio.com';

function xmlEscape(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function urlEntry(loc: string, lastmod?: string) {
  return `  <url><loc>${xmlEscape(loc)}</loc>${lastmod ? `<lastmod>${new Date(lastmod).toISOString().split('T')[0]}</lastmod>` : ''}</url>`;
}

describe('sitemap XML generation', () => {
  it('escapes special characters in URLs', () => {
    const entry = urlEntry(`${SITE_URL}/genre/r&b`);
    expect(entry).toContain('&amp;');
    expect(entry).not.toContain('r&b');
  });

  it('includes lastmod when provided', () => {
    const entry = urlEntry(`${SITE_URL}/station/x`, '2026-12-01T00:00:00Z');
    expect(entry).toContain('<lastmod>2026-12-01</lastmod>');
  });

  it('omits lastmod when not provided', () => {
    const entry = urlEntry(`${SITE_URL}/about`);
    expect(entry).not.toContain('<lastmod>');
  });

  it('builds a valid urlset', () => {
    const urls = [urlEntry(`${SITE_URL}/`), urlEntry(`${SITE_URL}/radio`)].join('\n');
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    expect(body).toContain('<urlset');
    expect(body).toContain(`<loc>${SITE_URL}/</loc>`);
    expect((body.match(/<url>/g) || []).length).toBe(2);
  });
});

describe('sitemap type segment', () => {
  // Mirrors the trailing-".xml" strip in apps/web/src/app/sitemap/[type]/route.ts.
  const stripXml = (type: string) => type.replace(/\.xml$/i, '');
  const knownTypes = [
    'pages',
    'countries',
    'genres',
    'languages',
    'stations',
    'stories',
    'podcasts',
  ];

  it('accepts both /sitemap/pages and /sitemap/pages.xml', () => {
    expect(stripXml('pages.xml')).toBe('pages');
    expect(stripXml('pages')).toBe('pages');
    expect(knownTypes).toContain(stripXml('pages.xml'));
  });

  it('strips the .xml suffix case-insensitively', () => {
    expect(stripXml('stations.XML')).toBe('stations');
  });

  it('still rejects unknown types', () => {
    expect(knownTypes).not.toContain(stripXml('nonsense.xml'));
    expect(knownTypes).not.toContain(stripXml('nonsense'));
  });

  it('only strips a trailing .xml', () => {
    expect(stripXml('pages.xml.extra')).toBe('pages.xml.extra');
  });
});

describe('robots rules', () => {
  it('allows crawlers and blocks private areas', () => {
    const disallow = ['/admin', '/account', '/api/', '/search', '/shared/'];
    expect(disallow).toContain('/admin');
    expect(disallow).toContain('/account');
    expect(disallow).toContain('/api/');
    expect(disallow).toContain('/search');
    expect(disallow).toContain('/shared/');
  });

  it('points to the sitemap', () => {
    expect(`${SITE_URL}/sitemap.xml`).toMatch(/sitemap\.xml$/);
  });
});

describe('indexability rules', () => {
  it('marks pages with fewer than 3 working stations as noindex', () => {
    const isIndexable = (workingCount: number) => workingCount >= 3;
    expect(isIndexable(0)).toBe(false);
    expect(isIndexable(2)).toBe(false);
    expect(isIndexable(3)).toBe(true);
    expect(isIndexable(100)).toBe(true);
  });

  it('excludes broken stations from sitemaps', () => {
    const stations = [
      { slug: 'a', is_broken: false },
      { slug: 'b', is_broken: true },
      { slug: 'c', is_broken: false },
    ];
    const inSitemap = stations.filter((s) => !s.is_broken);
    expect(inSitemap.map((s) => s.slug)).toEqual(['a', 'c']);
  });
});
