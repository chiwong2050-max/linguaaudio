export type SisterApp = {
  host: string;
  name: string;
  description: string;
  href: string;
};

const SELF_HOST = 'linguaaudio.com';
const FEED_URL = 'https://tezza.dev/network.json';

// Never link to these, even if they appear in the feed.
const BLOCKED_HOSTS = new Set([
  'listenaudio.app',
  'localaus.xyz',
  'ausstay.app',
  'aussiefinder.app',
  'localaus.app',
  'neighborlocal.com',
  'localeventfinder.com',
]);

// Cached copy of the current feed entry, used if the feed is unavailable.
const FALLBACK_SISTERS: SisterApp[] = [
  {
    host: 'radios.place',
    name: 'Radios.place',
    description: 'Free nonstop radio stations for every mood.',
    href: `https://radios.place/?utm_source=${SELF_HOST}`,
  },
  {
    host: 'aussietv.app',
    name: 'AussieTV',
    description: 'Free guide to official TV and radio streams worldwide.',
    href: `https://aussietv.app/?utm_source=${SELF_HOST}`,
  },
  {
    host: 'beatavo.com',
    name: 'Beatavo',
    description: 'Family-safe cartoon music videos to dance along with.',
    href: `https://beatavo.com/?utm_source=${SELF_HOST}`,
  },
  {
    host: 'educonnect.study',
    name: 'EduConnect',
    description: 'Free study tools, flashcards and calculators.',
    href: `https://educonnect.study/?utm_source=${SELF_HOST}`,
  },
];

type FeedSister = { d?: unknown; n?: unknown; p?: unknown };
type FeedShape = {
  sites?: Record<string, { sisters?: FeedSister[] }>;
  aliases?: Record<string, string>;
  excluded?: Record<string, string>;
};

function cleanHost(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const host = value.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(host)) {
    return null;
  }
  return host;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

function toSisterApps(sisters: FeedSister[], excluded: Set<string>): SisterApp[] {
  const seen = new Set<string>();
  const apps: SisterApp[] = [];
  for (const sister of sisters) {
    const host = cleanHost(sister?.d);
    if (!host || seen.has(host)) continue;
    if (host === SELF_HOST || host === `www.${SELF_HOST}`) continue;
    if (BLOCKED_HOSTS.has(host) || excluded.has(host)) continue;
    const name = cleanText(sister?.n, 80);
    if (!name) continue;
    seen.add(host);
    apps.push({
      host,
      name,
      description: cleanText(sister?.p, 160),
      href: `https://${host}/?utm_source=${SELF_HOST}`,
    });
    if (apps.length >= 5) break;
  }
  return apps;
}

export async function getSisterApps(): Promise<SisterApp[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(FEED_URL, {
      signal: controller.signal,
      next: { revalidate: 86400 },
    });
    if (!response.ok) return FALLBACK_SISTERS.slice(0, 5);
    const feed = (await response.json()) as FeedShape;
    const canonicalHost = feed.aliases?.[SELF_HOST] ?? SELF_HOST;
    const entry = feed.sites?.[SELF_HOST] ?? feed.sites?.[canonicalHost];
    const excluded = new Set(Object.keys(feed.excluded ?? {}));
    const apps = entry?.sisters ? toSisterApps(entry.sisters, excluded) : [];
    return apps.length > 0 ? apps : FALLBACK_SISTERS.slice(0, 5);
  } catch {
    return FALLBACK_SISTERS.slice(0, 5);
  } finally {
    clearTimeout(timer);
  }
}
