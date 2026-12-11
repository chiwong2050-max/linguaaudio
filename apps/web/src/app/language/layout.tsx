import type { Metadata } from 'next';
import { urlFor, alternatesFor } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Radio by language',
  description: 'Browse free live radio stations by broadcast language, with station counts.',
  alternates: { canonical: urlFor('/language'), languages: alternatesFor('/language') },
};

export default function LanguageIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
