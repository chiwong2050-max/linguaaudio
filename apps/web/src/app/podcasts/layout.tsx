import type { Metadata } from 'next';
import { pageMetadata, alternatesFor } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/podcasts',
  title: 'Podcasts',
  description:
    'Podcast shows from open public feeds, with full source credit. Audio streams from the original publisher.',
  languages: alternatesFor('/podcasts'),
});

export default function PodcastsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
