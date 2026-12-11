import type { Metadata } from 'next';
import { urlFor, alternatesFor } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Radio by genre',
  description: 'Browse free live radio stations by genre — music, news, talk and more.',
  alternates: { canonical: urlFor('/genre'), languages: alternatesFor('/genre') },
};

export default function GenreIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
