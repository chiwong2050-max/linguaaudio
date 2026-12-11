/**
 * Shared input validation, profanity filtering and rate limiting.
 * Used by public forms and search to keep rude text off public pages.
 */

const PROFANITY = [
  'fuck',
  'shit',
  'cunt',
  'bitch',
  'asshole',
  'dickhead',
  'whore',
  'slut',
  'nigger',
  'faggot',
  'wanker',
  'bastard',
  'twat',
  'pussy',
  'cocksucker',
];

/** Returns true if the text contains profanity (whole-word or embedded for long words). */
export function containsProfanity(text: string): boolean {
  const words = text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  return words.some((w) => PROFANITY.some((p) => w === p || (w.length > 4 && w.includes(p))));
}

/** Masks profanity with asterisks for safe display (never used for search echo). */
export function maskProfanity(text: string): string {
  let out = text;
  for (const p of PROFANITY) {
    const re = new RegExp(p, 'gi');
    out = out.replace(re, '*'.repeat(p.length));
  }
  return out;
}

/** Trim + cap length + strip control characters. */
export function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/** Valid email shape check (loose, for optional contact fields). */
export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;
}

// ---- Rate limiting (in-memory, per instance) ----
const buckets = new Map<string, number[]>();

/** Sliding-window rate limit. Returns true if allowed. */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}
