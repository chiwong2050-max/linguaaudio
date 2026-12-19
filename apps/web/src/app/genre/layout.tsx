import type { Metadata } from 'next';
import { pageMetadata, alternatesFor } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/genre',
  title: 'Radio by genre',
  description: 'Browse free live radio stations by genre — music, news, talk and more.',
  languages: alternatesFor('/genre'),
});

export default function GenreIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
