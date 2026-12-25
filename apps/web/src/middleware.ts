import { NextResponse, type NextRequest } from 'next/server';
import { isLocale, localeFromPathname, stripLocale } from './lib/i18n';

/**
 * Language-prefixed URLs: /es/radio/au serves the same page as /radio/au with
 * the Spanish interface. The locale is passed to the app as the x-la-locale
 * header (and stored in a cookie so later unprefixed visits keep it), and
 * hreflang alternates point at these prefixes.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  // Redirect www to bare domain
  if (pathname === '/') {
    const host = request.nextUrl.hostname;
    if (host.startsWith('www.')) {
      const bareHost = host.replace('www.', '');
      const httpsUrl = new URL(request.nextUrl);
      httpsUrl.hostname = bareHost;
      httpsUrl.pathname = '/';
      return NextResponse.redirect(httpsUrl.toString(), 301);
    }
  }

  const fromUrl = localeFromPathname(pathname);
  const fromCookie = request.cookies.get('la-locale')?.value;
  const locale = fromUrl || (fromCookie && isLocale(fromCookie) ? fromCookie : 'en');
  requestHeaders.set('x-la-locale', locale);

  if (fromUrl) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    const res = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
    res.cookies.set('la-locale', fromUrl, { path: '/', maxAge: 31536000, sameSite: 'lax' });
    res.headers.set('Content-Language', fromUrl);
    return res;
  }

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set('Content-Language', locale);
  return res;
}

export const config = {
  matcher: ['/((?!api|_next|favicon|sitemap|robots|llms).*)'],
};
