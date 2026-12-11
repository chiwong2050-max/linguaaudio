import { NextResponse, type NextRequest } from 'next/server';
import { LOCALES } from './lib/i18n';

const LOCALE_SET = new Set<string>(LOCALES);

/**
 * Language-prefixed URLs: /es/radio/au serves the same page as /radio/au with
 * the Spanish interface. The locale is stored in a cookie so the client
 * LocaleContext picks it up, and hreflang alternates point at these prefixes.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Detect a locale prefix: /es/..., /fr/...
  const match = pathname.match(/^\/([a-z]{2})(\/|$)/i);
  if (match && LOCALE_SET.has(match[1].toLowerCase())) {
    const locale = match[1].toLowerCase();
    const rest = pathname.slice(match[0].length) || '/';
    const url = request.nextUrl.clone();
    url.pathname = rest;
    const res = NextResponse.rewrite(url);
    res.cookies.set('la-locale', locale, { path: '/', maxAge: 31536000, sameSite: 'lax' });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|favicon|sitemap|robots|llms).*)'],
};
