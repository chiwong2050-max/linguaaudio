import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import VideoCollection from '@/components/VideoCollection';
import {
  CURATED_GENERATED_DATE,
  formatDurationIso,
  getPublishedSection,
  languageDisplayName,
  publishedSections,
  siblingSections,
  topicLabel,
  topicSlug,
  videoDescription,
  videoEmbedUrl,
  videoPagePath,
} from '@/lib/curatedVideos';
import { guideDescription, guideForSection } from '@/lib/videoGuides';
import { SITE_IMAGE_ALT, SITE_IMAGE_URL, urlFor } from '@/lib/site';

export const dynamicParams = false;

type TopicParams = { topic: string };

export function generateStaticParams(): TopicParams[] {
  return publishedSections().map((section) => ({
    topic: topicSlug(section.language, section.topic),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<TopicParams>;
}): Promise<Metadata> {
  const { topic } = await params;
  const section = getPublishedSection(topic);
  if (!section) {
    return { title: 'Videos not found', robots: { index: false, follow: true } };
  }

  const label = topicLabel(section);
  const description = guideDescription(section);
  const url = urlFor(`/videos/${topic}/`);

  return {
    title: { absolute: `${label} Videos & Guide | LinguaAudio` },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      siteName: 'Lingua Audio',
      url,
      title: `${label} Videos & Guide`,
      description,
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
    twitter: {
      card: 'summary',
      title: `${label} Videos & Guide`,
      description,
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
  };
}

export default async function VideoTopicPage({ params }: { params: Promise<TopicParams> }) {
  const { topic } = await params;
  const section = getPublishedSection(topic);
  if (!section) notFound();

  const label = topicLabel(section);
  const language = languageDisplayName(section.language);
  const guide = guideForSection(section);
  const videos = section.videos.slice(0, 6);
  const siblings = siblingSections(section);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${label} videos`,
    itemListElement: videos.map((video, index) => {
      const duration = formatDurationIso(video.duration_s);
      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'VideoObject',
          name: video.title,
          description: videoDescription(video, section),
          thumbnailUrl: video.thumb,
          uploadDate: CURATED_GENERATED_DATE,
          ...(duration ? { duration } : {}),
          embedUrl: videoEmbedUrl(video),
          contentUrl: urlFor(videoPagePath(video)),
        },
      };
    }),
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          { href: '/videos', label: 'Videos' },
          { label },
        ]}
      />

      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{label}: beginner videos &amp; guide</h1>
        <p className="text-gray-600 dark:text-gray-400">
          {videos.length} hand-picked {language} lessons, plus a short guide to practising what you
          hear.
        </p>
      </header>

      <section aria-labelledby="topic-videos" className="space-y-3">
        <h2 id="topic-videos" className="text-xl font-bold">
          Related videos
        </h2>
        <VideoCollection groups={[{ videos }]} />
      </section>

      <section aria-labelledby="topic-guide" className="space-y-3">
        <h2 id="topic-guide" className="text-xl font-bold">
          A beginner guide to {language} {section.topic === 'phrases' ? 'phrases' : 'pronunciation'}
        </h2>
        {guide.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-gray-700 dark:text-gray-300">
            {paragraph}
          </p>
        ))}
        <h3 className="pt-2 text-lg font-semibold">Practical takeaways</h3>
        <ul className="list-disc space-y-1 pl-5 text-gray-700 dark:text-gray-300">
          {guide.takeaways.map((takeaway) => (
            <li key={takeaway}>{takeaway}</li>
          ))}
        </ul>
      </section>

      <nav aria-label="Keep learning" className="flex flex-wrap gap-2 text-sm">
        <Link
          href={`/language/${section.language}`}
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
        <Link
          href="/language"
          className="rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
        >
          Browse languages
        </Link>
      </nav>

      {siblings.length > 0 && (
        <nav aria-label="Related video topics" className="space-y-2 text-sm">
          <h2 className="text-base font-semibold">More video topics</h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.map((sibling) => (
              <li key={topicSlug(sibling.language, sibling.topic)}>
                <Link
                  href={`/videos/${topicSlug(sibling.language, sibling.topic)}`}
                  className="rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
                >
                  {topicLabel(sibling)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
