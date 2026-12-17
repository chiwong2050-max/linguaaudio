/**
 * Helpers for story transcript text (the story_texts table).
 * See apps/web/docs/STORY-TEXTS.md for the table and import format.
 */

/** Language codes allowed on a story_texts row. */
export const STORY_TEXT_LANGS = [
  'en',
  'de',
  'fr',
  'es',
  'pt',
  'it',
  'nl',
  'ru',
  'ja',
  'zh',
  'el',
  'pl',
  'fi',
  'sv',
  'he',
  'ca',
  'da',
  'tl',
  'ar',
  'hi',
  'uk',
  'cs',
  'no',
  'ko',
  'hu',
] as const;

export type StoryTextLang = (typeof STORY_TEXT_LANGS)[number];

/** Right-to-left languages among STORY_TEXT_LANGS. */
const RTL_LANGS = ['ar', 'he'];

/**
 * Stories store their language as a display name (LibriVox-style), e.g.
 * "English"; transcripts use short codes. This maps one to the other.
 */
const NAME_TO_CODE: Record<string, StoryTextLang> = {
  english: 'en',
  german: 'de',
  french: 'fr',
  spanish: 'es',
  portuguese: 'pt',
  italian: 'it',
  dutch: 'nl',
  russian: 'ru',
  japanese: 'ja',
  chinese: 'zh',
  greek: 'el',
  polish: 'pl',
  finnish: 'fi',
  swedish: 'sv',
  hebrew: 'he',
  catalan: 'ca',
  danish: 'da',
  tagalog: 'tl',
  arabic: 'ar',
  hindi: 'hi',
  ukrainian: 'uk',
  czech: 'cs',
  norwegian: 'no',
  korean: 'ko',
  hungarian: 'hu',
  // Variants seen in catalogues
  'chinese (simplified)': 'zh',
  'chinese (traditional)': 'zh',
  'chinese (mandarin)': 'zh',
  'português': 'pt',
  'español': 'es',
  'français': 'fr',
  'deutsch': 'de',
  'italiano': 'it',
  'nederlands': 'nl',
  'русский': 'ru',
};

export function isStoryTextLang(x: string): x is StoryTextLang {
  return (STORY_TEXT_LANGS as readonly string[]).includes(x);
}

/** The transcript language code for a story's stored language name. */
export function storyLangCode(language?: string | null): StoryTextLang {
  const raw = (language || '').trim().toLowerCase();
  if (!raw) return 'en';
  const mapped = NAME_TO_CODE[raw];
  if (mapped) return mapped;
  if (isStoryTextLang(raw)) return raw;
  return 'en';
}

export function isStoryTextRtl(lang: string): boolean {
  return RTL_LANGS.includes(lang);
}

/** Split a transcript into paragraphs so it renders as real <p> elements. */
export function storyParagraphs(text: string): string[] {
  const trimmed = (text || '').replace(/\r\n/g, '\n').trim();
  if (!trimmed) return [];
  const blocks = trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (blocks.length > 1) return blocks;
  return trimmed
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);
}
