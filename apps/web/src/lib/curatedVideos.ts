/**
 * Curated, topic-matched YouTube lessons for the language pages.
 *
 * The JSON file is committed in the repo (LinguaAudio is self-hosted from
 * GitHub main), so no YouTube API call is ever made at runtime. Only the
 * videos in that file are ever shown.
 */
import curated from '@/data/curated-videos.json';

export type CuratedVideo = {
  id: string;
  title: string;
  channel: string;
  duration_s: number;
  watch_url: string;
  embed_url: string;
  thumb: string;
};

export type CuratedTopic = 'pronunciation' | 'phrases';

export type CuratedSection = {
  /** "<language>:<topic>", the key used in the data file. */
  key: string;
  label: string;
  path: string;
  language: string;
  topic: CuratedTopic;
  videos: CuratedVideo[];
};

type RawSection = Omit<CuratedSection, 'key'>;

const RAW_SECTIONS = curated.sections as Record<string, RawSection>;

/** ISO timestamp the curation was generated; used as the VideoObject uploadDate fallback. */
export const CURATED_GENERATED_AT: string = curated.generated_at;
export const CURATED_GENERATED_DATE: string = CURATED_GENERATED_AT.slice(0, 10);

export const ALL_SECTIONS: CuratedSection[] = Object.entries(RAW_SECTIONS).map(([key, s]) => ({
  key,
  ...s,
}));

const LANGUAGE_NAMES = new Map<string, string>();
for (const section of ALL_SECTIONS) {
  const base = section.label.split(' – ')[0]?.trim();
  if (base && !LANGUAGE_NAMES.has(section.language)) LANGUAGE_NAMES.set(section.language, base);
}

export function languageDisplayName(language: string): string {
  const known = LANGUAGE_NAMES.get(language);
  if (known) return known;
  return language
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function topicSlug(language: string, topic: CuratedTopic): string {
  return `${language}-${topic === 'phrases' ? 'phrases' : 'pronunciation'}`;
}

/** Lowercase URL slug for matching a language page such as "chinese-(mandarin)". */
export function normalizeLanguageSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function topicHeading(topic: CuratedTopic): string {
  return topic === 'phrases' ? 'Beginner phrases & conversation' : 'Pronunciation';
}

/** Short label used in hub titles, e.g. "Spanish Pronunciation". */
export function topicLabel(section: CuratedSection): string {
  const topic = section.topic === 'phrases' ? 'Beginner Phrases' : 'Pronunciation';
  return `${languageDisplayName(section.language)} ${topic}`;
}

export function sectionsForLanguage(language: string): CuratedSection[] {
  const slug = normalizeLanguageSlug(language);
  return ALL_SECTIONS.filter((s) => {
    const target = normalizeLanguageSlug(s.language);
    return slug === target || slug.startsWith(`${target}-`) || target.startsWith(`${slug}-`);
  }).sort((a, b) => (a.topic === b.topic ? 0 : a.topic === 'pronunciation' ? -1 : 1));
}

export function sectionFor(language: string, topic: CuratedTopic): CuratedSection | undefined {
  return ALL_SECTIONS.find((s) => s.language === language && s.topic === topic);
}

/**
 * AdSense low-value safeguard: a topic hub is only published when it has at
 * least 2 verified videos.
 */
export const MIN_TOPIC_VIDEOS = 2;

export function publishedSections(): CuratedSection[] {
  return ALL_SECTIONS.filter((s) => s.videos.length >= MIN_TOPIC_VIDEOS).sort((a, b) =>
    topicSlug(a.language, a.topic).localeCompare(topicSlug(b.language, b.topic))
  );
}

const PUBLISHED_BY_SLUG = new Map(publishedSections().map((s) => [topicSlug(s.language, s.topic), s]));

export function getPublishedSection(slug: string): CuratedSection | undefined {
  return PUBLISHED_BY_SLUG.get(slug);
}

export function isTopicPublished(language: string, topic: CuratedTopic): boolean {
  return PUBLISHED_BY_SLUG.has(topicSlug(language, topic));
}

export function publishedTopicPath(language: string, topic: CuratedTopic): string {
  return `/videos/${topicSlug(language, topic)}`;
}

/** Sibling hubs: same language first, then the same topic in other languages. */
export function siblingSections(section: CuratedSection, limit = 6): CuratedSection[] {
  const slug = topicSlug(section.language, section.topic);
  return publishedSections()
    .filter((s) => topicSlug(s.language, s.topic) !== slug)
    .sort((a, b) => {
      const sameLangA = a.language === section.language ? 0 : 1;
      const sameLangB = b.language === section.language ? 0 : 1;
      if (sameLangA !== sameLangB) return sameLangA - sameLangB;
      const sameTopicA = a.topic === section.topic ? 0 : 1;
      const sameTopicB = b.topic === section.topic ? 0 : 1;
      if (sameTopicA !== sameTopicB) return sameTopicA - sameTopicB;
      return topicSlug(a.language, a.topic).localeCompare(topicSlug(b.language, b.topic));
    })
    .slice(0, limit);
}

/** "36:31" (or "1:02:03" for hour-long lessons). */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** ISO 8601 duration for schema.org VideoObject, e.g. 2191 -> "PT36M31S". */
export function formatDurationIso(seconds: number): string | undefined {
  if (!Number.isFinite(seconds) || seconds <= 0) return undefined;
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `PT${h > 0 ? `${h}H` : ''}${m > 0 ? `${m}M` : ''}${sec > 0 ? `${sec}S` : ''}` || 'PT0S';
}

/** VideoObject description built from the curated title and channel. */
export function videoDescription(video: CuratedVideo, section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  const kind = section.topic === 'phrases' ? 'beginner phrases' : 'pronunciation';
  return `"${video.title}" is a ${kind} lesson for ${language} learners, presented by ${video.channel}.`;
}
