import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import TopicFilter from '@/components/TopicFilter';
import type { TopicItem } from '@/components/TopicFilter';
import { languageDisplayName, publishedSections, topicLabel, topicSlug } from '@/lib/curatedVideos';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/videos',
  title: 'Language learning videos',
  description:
    'Beginner pronunciation and phrase videos for every language on Lingua Audio, grouped by topic with short, practical study guides.',
  robots: { index: true, follow: true },
});

export default function VideosIndexPage() {
  const sections = publishedSections();
  if (sections.length === 0) notFound();

  const topics: TopicItem[] = sections.map((section) => ({
    slug: topicSlug(section.language, section.topic),
    label: topicLabel(section),
    language: languageDisplayName(section.language),
    count: section.videos.length,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Videos' }]} />
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Language learning videos</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Short, beginner-friendly lessons for the languages you hear on Lingua Audio radio. Every
          topic collects only hand-picked videos, with a study guide and a link back to the matching
          language page.
        </p>
      </div>

      <TopicFilter topics={topics} />

      <p className="text-sm text-gray-600 dark:text-gray-400">
        Looking for live audio instead? Browse{' '}
        <Link href="/language" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">
          radio stations by language
        </Link>
        .
      </p>
    </div>
  );
}
