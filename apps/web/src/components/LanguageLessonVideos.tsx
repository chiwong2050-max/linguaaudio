import { sectionsForLanguage, isTopicPublished, publishedTopicPath, topicHeading } from '@/lib/curatedVideos';
import type { CuratedTopic } from '@/lib/curatedVideos';
import VideoCollection from './VideoCollection';
import type { VideoGroup } from './VideoCollection';

/**
 * Topic-matched beginner videos for one language page, rendered between the
 * station browser and the FAQ. Renders nothing when the curated data has no
 * section for this language.
 */
export default function LanguageLessonVideos({
  language,
  displayName,
}: {
  language: string;
  displayName: string;
}) {
  const sections = sectionsForLanguage(language);
  if (sections.length === 0) return null;

  const groups: VideoGroup[] = sections.map((section) => {
    const topic = section.topic as CuratedTopic;
    const published = isTopicPublished(section.language, topic);
    return {
      heading: topicHeading(topic),
      hubHref: published ? publishedTopicPath(section.language, topic) : undefined,
      hubLabel: published
        ? `View all ${displayName} ${topic === 'phrases' ? 'beginner phrases' : 'pronunciation'} videos`
        : undefined,
      videos: section.videos,
    };
  });

  return (
    <section
      aria-labelledby="language-lesson-videos"
      className="space-y-4 border-t border-gray-200 pt-5 dark:border-gray-800"
    >
      <div className="space-y-1">
        <h2 id="language-lesson-videos" className="text-xl font-bold">
          Learn {displayName}: beginner pronunciation &amp; phrase videos
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Free beginner lessons picked for {displayName} learners. Press play to watch inline, or
          open a video page for study tips and related lessons.
        </p>
      </div>
      <VideoCollection groups={groups} />
    </section>
  );
}
