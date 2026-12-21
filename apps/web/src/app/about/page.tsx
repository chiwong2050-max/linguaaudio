import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SITE_NAME, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/about',
  title: 'About',
  description:
    'What Lingua Audio is: free radio, public-domain stories and podcasts from around the world, family-friendly and accessible.',
});

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'About' }]} />
      <h1 className="text-2xl font-bold">About {SITE_NAME}</h1>
      <p>
        {SITE_NAME} is a free, family-friendly way to listen to live radio from around the world,
        public-domain audiobook stories, and open podcasts. We link to publicly available streams
        and feeds — we never host copyrighted audio.
      </p>
      <p>
        The site is built to be fast, work well on a phone, and be easy to use with a keyboard or
        screen reader.
      </p>
      <ul className="list-disc pl-5 space-y-1 text-sm">
        <li>
          <Link href="/credits" className="underline">
            Data sources and credits
          </Link>
        </li>
        <li>
          <Link href="/accessibility" className="underline">
            Accessibility
          </Link>
        </li>
        <li>
          <Link href="/terms" className="underline">
            Terms of Use
          </Link>
        </li>
        <li>
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
        </li>
        <li>
          <Link href="/contact" className="underline">
            Contact and removal requests
          </Link>
        </li>
      </ul>
    </div>
  );
}
