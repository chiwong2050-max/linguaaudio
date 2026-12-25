import type { Metadata } from 'next';

/**
 * Single source of truth for the canonical site URL.
 * APP_URL wins (it is the public URL the app is served from); SITE_URL is the
 * fallback. Change either env var when self-hosting — everything derives from it.
 */
export const SITE_URL = (
  process.env.APP_URL ||
  process.env.SITE_URL ||
  'https://linguaaudio.com'
).replace(/\/$/, '');

export const SITE_NAME = 'Lingua Audio';

/** Absolute URL for a path, e.g. urlFor('/radio/au') → https://linguaaudio.com/radio/au */
export function urlFor(path: string): string {
  const cleanPath = path.toLowerCase();
  return `${SITE_URL}${cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`}`;
}

/** Default share preview image (og:image / twitter:image) for pages without their own artwork. */
export const SITE_IMAGE_URL = `${SITE_URL}/cards/view/20261218_linguaaudio-0071_stripes.webp`;

/** Alt text for the default share image (og:image:alt / twitter:image:alt). */
export const SITE_IMAGE_ALT = 'Lingua Audio phrase of the day card';

/** Supported interface locales (must match lib/i18n.ts). */
export const SITE_LOCALES = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'zh',
  'ja',
  'ko',
  'ar',
  'hi',
] as const;

/** hreflang alternates for a path: all locales + x-default (unprefixed). */
export function alternatesFor(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of SITE_LOCALES) {
    out[l] = l === 'en' ? urlFor(path) : urlFor(`/${l}${path === '/' ? '' : path}`);
  }
  out['x-default'] = urlFor(path);
  return out;
}

/** Fallback Open Graph copy for a page that does not set its own. */
const DEFAULT_OG_TITLE = `${SITE_NAME} — free radio, stories and podcasts`;
const DEFAULT_OG_DESCRIPTION =
  'Live radio, public-domain stories and podcasts from around the world. Free and family-friendly.';

/** Open Graph title for a page title: a plain string gets the site-name suffix. */
function ogTitleFor(title: Metadata['title']): string | undefined {
  if (typeof title === 'string') return `${title} — ${SITE_NAME}`;
  if (title && typeof title === 'object' && 'absolute' in title) return title.absolute;
  return undefined;
}

/**
 * Build a page's whole metadata block in one place, so og:url, og:title,
 * twitter:title and the matching descriptions always point at the page itself.
 *
 * Next.js shallow-merges metadata: a page that defines `openGraph` (or
 * `twitter`) replaces the parent's whole object, so a page that sets its own
 * canonical must also set these, or it inherits the homepage's values.
 *
 * `title` behaves exactly like the `title` metadata field — a plain string is
 * templated with the site name by the root layout, `{ absolute }` is not.
 */
export function pageMetadata(opts: {
  /** Path used for the canonical and og:url, e.g. '/about'. */
  path: string;
  title?: Metadata['title'];
  description?: string;
  /** Share image; defaults to SITE_IMAGE_URL. */
  image?: string;
  /** Alt text for the share image; defaults to SITE_IMAGE_ALT. */
  imageAlt?: string;
  type?: 'website' | 'article';
  /** hreflang alternates, usually alternatesFor(path). */
  languages?: Record<string, string>;
  robots?: Metadata['robots'];
}): Metadata {
  const url = urlFor(opts.path);
  const image = opts.image ?? SITE_IMAGE_URL;
  const imageAlt = opts.imageAlt ?? SITE_IMAGE_ALT;
  const ogTitle = ogTitleFor(opts.title) ?? DEFAULT_OG_TITLE;
  const description = opts.description ?? DEFAULT_OG_DESCRIPTION;

  return {
    ...(opts.title !== undefined ? { title: opts.title } : {}),
    ...(opts.description !== undefined ? { description: opts.description } : {}),
    alternates: { canonical: url, ...(opts.languages ? { languages: opts.languages } : {}) },
    ...(opts.robots !== undefined ? { robots: opts.robots } : {}),
    openGraph: {
      type: opts.type ?? 'website',
      siteName: SITE_NAME,
      url,
      title: ogTitle,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: 'summary',
      title: ogTitle,
      description,
      images: [{ url: image, alt: imageAlt }],
    },
  };
}
