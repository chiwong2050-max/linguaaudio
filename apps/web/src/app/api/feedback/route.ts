import sql from '@/app/api/utils/sql';
import { getIdentity } from '../utils/identity';

// Simple in-memory rate limit: max 5 messages per device per hour
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Spam trap: hidden field that real users never fill
    if (body.website && String(body.website).length > 0) {
      return Response.json({ ok: true }); // silently drop
    }

    const message = String(body.message || '')
      .trim()
      .slice(0, 1000);
    if (!message) {
      return Response.json({ error: 'Message required' }, { status: 400 });
    }

    // Rate limit per visitor (signed-in user, else device id)
    const { userId, deviceId } = await getIdentity(request);
    const rateKey = userId || deviceId || 'anonymous';
    const now = Date.now();
    const hits = (rateMap.get(rateKey) || []).filter((t) => now - t < RATE_WINDOW_MS);
    if (hits.length >= RATE_LIMIT) {
      return Response.json(
        { error: 'Too many messages. Please try again later.' },
        { status: 429 }
      );
    }
    hits.push(now);
    rateMap.set(rateKey, hits);

    await sql`INSERT INTO feedback (page, message, contact, type)
      VALUES (${String(body.page || '').slice(0, 300)}, ${message}, ${String(body.contact || '').slice(0, 200)}, ${body.type === 'idea' ? 'idea' : 'problem'})`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Failed to save' }, { status: 500 });
  }
}
