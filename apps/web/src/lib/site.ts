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
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Default share preview image (og:image / twitter:image) for pages without their own artwork. */
export const SITE_IMAGE_URL = `${SITE_URL}/cards/view/20261218_linguaaudio-0071_stripes.webp`;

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
    out[l] = l === 'en' ? urlFor(path) : urlFor(`/${l}${path}`);
  }
  out['x-default'] = urlFor(path);
  return out;
}
