import type { Metadata } from 'next';
import { pageMetadata, alternatesFor } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/language',
  title: 'Radio by language',
  description: 'Browse free live radio stations by broadcast language, with station counts.',
  languages: alternatesFor('/language'),
});

export default function LanguageIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
