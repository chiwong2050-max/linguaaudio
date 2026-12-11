import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { SITE_NAME, urlFor, alternatesFor } from '@/lib/site';

export const metadata: Metadata = {
  title: `${SITE_NAME} — free radio, stories and podcasts`,
  description:
    'Listen to live radio stations, public-domain audiobook stories and podcasts from around the world. Free, family-friendly and accessible.',
  alternates: { canonical: urlFor('/'), languages: alternatesFor('/') },
};

export default function Home() {
  return <HomeClient />;
}
