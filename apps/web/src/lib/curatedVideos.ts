/**
 * Curated, topic-matched YouTube lessons for the language pages.
 *
 * The JSON file is committed in the repo (LinguaAudio is self-hosted from
 * GitHub main), so no YouTube API call is ever made at runtime. Only the
 * videos in that file are ever shown.
 */
import curated from '@/data/curated-videos.json';
import {
  formatDuration,
  formatDurationIso,
  slugifyVideoTitle,
  videoEmbedSrc,
  videoEmbedUrl,
  videoPagePath,
  videoPageSlug,
} from './videoUtils';

export {
  formatDuration,
  formatDurationIso,
  slugifyVideoTitle,
  videoEmbedSrc,
  videoEmbedUrl,
  videoPagePath,
  videoPageSlug,
};

export type CuratedVideo = {
  id: string;
  title: string;
  channel: string;
  duration_s: number;
  embed_url: string;
  thumb: string;
};

/** Raw JSON entries still carry a legacy watch_url; never pass it to the UI. */
type RawCuratedVideo = CuratedVideo & { watch_url?: string };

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

type RawSection = Omit<CuratedSection, 'key' | 'videos'> & { videos: RawCuratedVideo[] };

const RAW_SECTIONS = curated.sections as Record<string, RawSection>;

function cleanVideo(video: RawCuratedVideo): CuratedVideo {
  return {
    id: video.id,
    title: video.title,
    channel: video.channel,
    duration_s: video.duration_s,
    embed_url: video.embed_url,
    thumb: video.thumb,
  };
}

/** ISO timestamp the curation was generated; used as the VideoObject uploadDate fallback. */
export const CURATED_GENERATED_AT: string = curated.generated_at;
export const CURATED_GENERATED_DATE: string = CURATED_GENERATED_AT.slice(0, 10);

export const ALL_SECTIONS: CuratedSection[] = Object.entries(RAW_SECTIONS).map(([key, s]) => ({
  key,
  ...s,
  videos: s.videos.map(cleanVideo),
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

/** VideoObject description built from the curated title and channel. */
export function videoDescription(video: CuratedVideo, section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  const kind = section.topic === 'phrases' ? 'beginner phrases' : 'pronunciation';
  return `"${video.title}" is a ${kind} lesson for ${language} learners, presented by ${video.channel}.`;
}

export type CuratedVideoPage = {
  video: CuratedVideo;
  /** Primary section for the video; duplicated videos keep the first section in the data file. */
  section: CuratedSection;
  slug: string;
  /** Every section that lists this video. */
  sections: CuratedSection[];
};

const VIDEO_PAGES_BY_ID = new Map<string, CuratedVideoPage>();
for (const section of ALL_SECTIONS) {
  for (const video of section.videos) {
    const existing = VIDEO_PAGES_BY_ID.get(video.id);
    if (existing) {
      if (!existing.sections.includes(section)) existing.sections.push(section);
      continue;
    }
    VIDEO_PAGES_BY_ID.set(video.id, {
      video,
      section,
      slug: videoPageSlug(video),
      sections: [section],
    });
  }
}

const ALL_VIDEO_PAGES = Array.from(VIDEO_PAGES_BY_ID.values());
const VIDEO_PAGE_BY_SLUG = new Map(ALL_VIDEO_PAGES.map((page) => [page.slug, page]));

export function allVideoPages(): CuratedVideoPage[] {
  return ALL_VIDEO_PAGES;
}

export function getVideoPage(slug: string): CuratedVideoPage | undefined {
  return VIDEO_PAGE_BY_SLUG.get(slug);
}

/** Up to `limit` related on-site video pages, preferring the same topic and language. */
export function relatedVideoPages(page: CuratedVideoPage, limit = 6): CuratedVideoPage[] {
  const { section } = page;
  const scored = ALL_VIDEO_PAGES.filter((candidate) => candidate.video.id !== page.video.id).map(
    (candidate, index) => {
      let score = 4;
      if (candidate.sections.some((s) => s.key === section.key)) score = 0;
      else if (
        candidate.sections.some((s) => s.language === section.language && s.topic === section.topic)
      )
        score = 1;
      else if (candidate.sections.some((s) => s.language === section.language)) score = 2;
      else if (candidate.sections.some((s) => s.topic === section.topic)) score = 3;
      return { candidate, score, index };
    }
  );
  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.slice(0, limit).map((entry) => entry.candidate);
}
