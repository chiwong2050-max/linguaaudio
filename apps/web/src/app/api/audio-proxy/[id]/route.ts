import sql from '@/app/api/utils/sql';

const UA = 'LinguaAudio/1.0 (linguaaudio.com)';
const connections = new Map<string, number>();

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stationId = Number(id);
  if (!stationId || Number.isNaN(stationId)) {
    return new Response('Bad request', { status: 400 });
  }

  // Simple per-IP connection limit
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const count = connections.get(ip) || 0;
  if (count >= 3) return new Response('Too many connections', { status: 429 });
  connections.set(ip, count + 1);

  try {
    const rows =
      await sql`SELECT url_resolved FROM stations WHERE id = ${stationId} AND is_broken = false LIMIT 1`;
    const url = rows[0]?.url_resolved;
    if (!url) return new Response('Not found', { status: 404 });

    // Only proxy http (insecure) streams; https streams play directly in the browser
    if (url.startsWith('https://')) {
      return Response.redirect(url, 302);
    }

    const upstream = await exportFetch(url, {
      headers: { 'User-Agent': UA, 'Icy-MetaData': '1' },
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok || !upstream.body) {
      return new Response('Upstream error', { status: 502 });
    }

    const headers = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'audio/mpeg',
      'Cache-Control': 'no-store',
    });
    const icy = upstream.headers.get('icy-name');
    if (icy) headers.set('icy-name', icy);

    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return new Response('Proxy error', { status: 502 });
  } finally {
    const c = connections.get(ip) || 1;
    if (c <= 1) connections.delete(ip);
    else connections.set(ip, c - 1);
  }
}

import { exportFetch as exportFetch } from "../../../../lib/export-server-fetch";
