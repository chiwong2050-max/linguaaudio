import type { Metadata } from 'next';
import { urlFor, alternatesFor } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Radio by country',
  description:
    'Browse free live radio stations by country and continent. Pick a country and listen free.',
  alternates: { canonical: urlFor('/radio'), languages: alternatesFor('/radio') },
};

export default function RadioIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
