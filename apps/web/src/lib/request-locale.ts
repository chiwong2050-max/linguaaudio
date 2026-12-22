import { headers } from 'next/headers';
import { isLocale, type Locale } from '@/lib/i18n';

/**
 * Interface locale for the current request.
 *
 * The middleware puts the locale of a language-prefixed URL (or the saved
 * `la-locale` cookie) on the `x-la-locale` request header, so server
 * components can render the same language the client shows.
 */
export async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  const value = requestHeaders.get('x-la-locale');
  return value && isLocale(value) ? value : 'en';
}
