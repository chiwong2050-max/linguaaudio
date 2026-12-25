import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import LiteYouTube from '@/components/LiteYouTube';
import {
  CURATED_GENERATED_DATE,
  allVideoPages,
  formatDuration,
  formatDurationIso,
  getVideoPage,
  isTopicPublished,
  languageDisplayName,
  publishedSections,
  publishedTopicPath,
  relatedVideoPages,
  topicLabel,
  videoDescription,
  videoEmbedUrl,
} from '@/lib/curatedVideos';
import type { CuratedSection, CuratedVideo } from '@/lib/curatedVideos';
import { guideForSection } from '@/lib/videoGuides';
import { urlFor } from '@/lib/site';

export const dynamicParams = false;

type WatchParams = { slug: string };

export function generateStaticParams(): WatchParams[] {
  return allVideoPages().map((page) => ({ slug: page.slug }));
}

function kindLabel(section: CuratedSection): string {
  return section.topic === 'phrases' ? 'beginner phrases' : 'pronunciation';
}

function videoPageUrl(slug: string): string {
  return urlFor(`/videos/watch/${slug}/`);
}

function metaDescription(video: CuratedVideo, section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  const kind = kindLabel(section);
  const duration = formatDuration(video.duration_s);
  const full = `${video.title} — ${video.channel}${duration ? ` (${duration})` : ''}: ${language} ${kind} lesson with what it covers, topic overview, practice tips and related videos.`;
  if (full.length <= 158) return full;
  return `${full.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

function coverageParagraph(video: CuratedVideo, section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  const kind = kindLabel(section);
  const duration = formatDuration(video.duration_s);
  const durationNote = duration ? ` It runs ${duration}.` : '';
  return `"${video.title}" is a ${language} ${kind} lesson from ${video.channel}.${durationNote} It is part of the ${topicLabel(section)} collection on LinguaAudio, chosen for beginners who want clear examples they can pause, repeat and practise at their own pace.`;
}

function focusParagraph(video: CuratedVideo, section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  if (section.topic === 'phrases') {
    return `Use the video to hear complete ${language} phrases in a natural exchange rather than as isolated vocabulary. Watch one short section, pause after each phrase and repeat it aloud, paying attention to the rhythm, politeness and wording ${video.channel} models.`;
  }
  return `Use the video to hear how ${language} sounds are shaped and linked in real speech. Listen for the examples ${video.channel} demonstrates, pause after each one, and copy the mouth position and rhythm before moving on to the next sound.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<WatchParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getVideoPage(slug);
  if (!page) {
    return { title: 'Video not found', robots: { index: false, follow: true } };
  }

  const { video, section } = page;
  const label = topicLabel(section);
  const title = `${video.title} | ${label} video | LinguaAudio`;
  const description = metaDescription(video, section);
  const url = videoPageUrl(page.slug);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      siteName: 'Lingua Audio',
      url,
      title,
      description,
      images: [{ url: video.thumb, alt: `Thumbnail for ${video.title}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: video.thumb, alt: `Thumbnail for ${video.title}` }],
    },
  };
}

export default async function VideoWatchPage({ params }: { params: Promise<WatchParams> }) {
  const { slug } = await params;
  const page = getVideoPage(slug);
  if (!page) notFound();

  const { video, section } = page;
  const language = languageDisplayName(section.language);
  const kind = kindLabel(section);
  const label = topicLabel(section);
  const duration = formatDuration(video.duration_s);
  const isoDuration = formatDurationIso(video.duration_s);
  const guide = guideForSection(section);
  const related = relatedVideoPages(page, 6);
  const url = videoPageUrl(page.slug);

  const hubPublished = isTopicPublished(section.language, section.topic);
  const hubHref = hubPublished
    ? publishedTopicPath(section.language, section.topic)
    : (() => {
        const sibling = publishedSections().find(
          (s) => s.language === section.language && s.topic !== section.topic
        );
        return sibling ? publishedTopicPath(sibling.language, sibling.topic) : undefined;
      })();
  const hubLabel = hubPublished ? `All ${label} videos` : `More ${language} videos`;

  const crumbs = [
    { href: '/', label: 'Home' },
    { href: '/videos', label: 'Videos' },
    ...(hubPublished
      ? [{ href: publishedTopicPath(section.language, section.topic), label }]
      : []),
    { label: video.title },
  ];

  const videoJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: videoDescription(video, section),
    thumbnailUrl: video.thumb,
    embedUrl: videoEmbedUrl(video),
    contentUrl: url,
    uploadDate: CURATED_GENERATED_DATE,
    ...(isoDuration ? { duration: isoDuration } : {}),
    publisher: {
      '@type': 'Organization',
      name: 'Lingua Audio',
      url: urlFor('/'),
    },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, '\\u003c') }}
      />

      <Breadcrumbs items={crumbs} />

      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{video.title}</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Credit: {video.channel}
          {duration ? ` · ${duration}` : ''}
        </p>
      </header>

      <div className="max-w-3xl">
        <LiteYouTube video={video} showTitle={false} showCredit={false} />
      </div>

      <section aria-labelledby="video-coverage" className="space-y-2">
        <h2 id="video-coverage" className="text-xl font-bold">
          What this video covers
        </h2>
        <p className="text-gray-700 dark:text-gray-300">{coverageParagraph(video, section)}</p>
        <p className="text-gray-700 dark:text-gray-300">{focusParagraph(video, section)}</p>
      </section>

      <section aria-labelledby="topic-overview" className="space-y-2">
        <h2 id="topic-overview" className="text-xl font-bold">
          {label} overview
        </h2>
        {guide.paragraphs.slice(0, 2).map((paragraph) => (
          <p key={paragraph} className="text-gray-700 dark:text-gray-300">
            {paragraph}
          </p>
        ))}
      </section>

      <section aria-labelledby="practice-tips" className="space-y-2">
        <h2 id="practice-tips" className="text-xl font-bold">
          Practice tips for {language} {kind}
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-gray-700 dark:text-gray-300">
          {guide.takeaways.map((takeaway) => (
            <li key={takeaway}>{takeaway}</li>
          ))}
        </ul>
      </section>

      <nav aria-label="Explore more" className="flex flex-wrap gap-2 text-sm">
        {hubHref && (
          <Link
            href={hubHref}
            className="rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
          >
            {hubLabel}
          </Link>
        )}
        <Link
          href={section.path}
          className="rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
        >
          All {language} radio stations
        </Link>
        <Link
          href="/videos"
          className="rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
        >
          All video topics
        </Link>
      </nav>

      {related.length > 0 && (
        <section aria-labelledby="related-videos" className="space-y-3">
          <div className="space-y-1">
            <h2 id="related-videos" className="text-xl font-bold">
              Related {language} {kind} videos
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              More hand-picked lessons to watch inline and explore on their own pages.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedPage) => (
              <LiteYouTube key={relatedPage.video.id} video={relatedPage.video} />
            ))}
          </div>
        </section>
      )}

      <p className="text-sm text-gray-600 dark:text-gray-400">
        <Link href="/videos" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">
          Back to all language learning videos
        </Link>
        .
      </p>
    </div>
  );
}
