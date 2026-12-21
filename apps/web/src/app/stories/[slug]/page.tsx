import sql from '@/app/api/utils/sql';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import StoryClient, { type StoryChapter } from './StoryClient';
import { SITE_NAME, SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor, alternatesFor } from '@/lib/site';
import { storyLangCode, isStoryTextRtl, storyParagraphs } from '@/lib/story-text';

export const revalidate = 3600;

type Story = {
  id: number;
  slug: string;
  title: string;
  author: string | null;
  language: string | null;
  description: string | null;
  image_url: string | null;
  source_url: string | null;
};

type StoryText = {
  chapter_number: number | null;
  lang: string;
  text: string;
  source: string | null;
};

async function getStory(slug: string): Promise<Story | null> {
  const rows = await sql`
    SELECT id, slug, title, author, language, description, image_url, source_url
    FROM stories WHERE slug = ${slug} LIMIT 1`;
  return (rows[0] as Story) || null;
}

async function getChapters(storyId: number): Promise<StoryChapter[]> {
  return (await sql`
    SELECT id, chapter_number, title, audio_url, duration_seconds
    FROM story_chapters WHERE story_id = ${storyId} ORDER BY chapter_number`) as StoryChapter[];
}

async function getTexts(storyId: number): Promise<StoryText[]> {
  // The transcripts table is filled separately, so a story without it (or a
  // database where it is not created yet) simply has no transcript block.
  try {
    return (await sql`
      SELECT chapter_number, lang, text, source
      FROM story_texts WHERE story_id = ${storyId} ORDER BY chapter_number, lang`) as StoryText[];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const canonical = urlFor(`/stories/${slug}`);
  const languages = alternatesFor(`/stories/${slug}`);

  // The slug is enough for the canonical, so a lookup failure must not drop it.
  let story: Story | null = null;
  try {
    story = await getStory(slug);
  } catch {
    story = null;
  }

  if (!story) {
    return {
      title: { absolute: `Story - ${SITE_NAME}` },
      alternates: { canonical, languages },
    };
  }

  const title = `${story.title}${story.author ? ` by ${story.author}` : ''} – free audiobook | ${SITE_NAME}`;
  const description = (
    story.description ||
    `Listen to ${story.title}${story.author ? ` by ${story.author}` : ''}, a free public-domain audiobook from LibriVox, on ${SITE_NAME}.`
  ).slice(0, 155);
  const image = story.image_url || SITE_IMAGE_URL;
  const imageAlt = story.image_url ? `${story.title} cover` : SITE_IMAGE_ALT;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: { card: 'summary', title, description, images: [{ url: image, alt: imageAlt }] },
  };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();

  const [chapters, texts] = await Promise.all([getChapters(story.id), getTexts(story.id)]);

  const lang = storyLangCode(story.language);
  const dir: 'rtl' | undefined = isStoryTextRtl(lang) ? 'rtl' : undefined;
  const chapterTitles = new Map(
    chapters
      .filter((c) => c.chapter_number != null)
      .map((c) => [c.chapter_number as number, c.title])
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AudioObject',
    name: story.title,
    inLanguage: lang,
    url: urlFor(`/stories/${story.slug}`),
    ...(story.author ? { author: { '@type': 'Person', name: story.author } } : {}),
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          { href: '/stories', label: 'Stories' },
          { label: story.title },
        ]}
      />
      <h1 className="text-2xl font-bold">{story.title}</h1>
      <p className="text-gray-500 dark:text-gray-400">
        by {story.author} · {story.language}
      </p>
      {story.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{story.description}</p>
      )}

      <StoryClient slug={story.slug} chapters={chapters} />

      {texts.length > 0 && (
        <details className="border border-gray-200 dark:border-gray-800 rounded-xl">
          <summary className="cursor-pointer px-4 py-3 font-medium">Read the transcript</summary>
          <div className="px-4 pb-4 space-y-3" lang={lang} dir={dir}>
            {texts.map((t, i) => {
              const heading =
                texts.length > 1 && t.chapter_number
                  ? chapterTitles.get(t.chapter_number) || `Chapter ${t.chapter_number}`
                  : null;
              return (
                <div key={`${t.chapter_number}-${t.lang}-${i}`} className="space-y-3">
                  {heading && <h3 className="text-lg font-semibold">{heading}</h3>}
                  {storyParagraphs(t.text).map((p, j) => (
                    <p key={j} className="text-sm text-gray-700 dark:text-gray-300">
                      {p}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        </details>
      )}

      <p className="text-xs text-gray-500 flex items-center gap-1">
        Read by LibriVox volunteers, public domain. Source:{' '}
        <a
          href={story.source_url || 'https://librivox.org'}
          target="_blank"
          rel="noopener noreferrer"
          className="underline inline-flex items-center gap-1"
        >
          LibriVox <ExternalLink size={12} />
        </a>
      </p>
    </div>
  );
}
