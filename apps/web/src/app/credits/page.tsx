import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/credits',
  title: { absolute: 'Data sources and credits - Lingua Audio' },
  description:
    'Where Lingua Audio audio comes from: the Radio Browser community database, LibriVox public-domain audiobooks and the Apple iTunes podcast directory, each credited to its original source.',
});

export default function CreditsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Data sources and credits' }]} />
      <h1 className="text-2xl font-bold">Data sources and credits</h1>
      <p>Lingua Audio does not host audio. We link to these free, public sources:</p>
      <ul className="list-disc pl-5 space-y-3">
        <li>
          <strong>Live radio stations</strong> — the{' '}
          <a
            href="https://www.radio-browser.info"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Radio Browser
          </a>{' '}
          community database. Station names, stream URLs and details come from community
          contributions.
        </li>
        <li>
          <strong>Stories</strong> —{' '}
          <a
            href="https://librivox.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            LibriVox
          </a>{' '}
          public-domain audiobooks, read by volunteer narrators. Each story page links to its
          LibriVox source.
        </li>
        <li>
          <strong>Podcasts</strong> — show and episode details from the free{' '}
          <a
            href="https://itunes.apple.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Apple iTunes Search API
          </a>{' '}
          and each show's own public RSS feed. Each show links to its original source.
        </li>
      </ul>
      <p className="text-sm text-gray-500">
        Rights holders: if you believe any linked content should not appear, please use our{' '}
        <a href="/contact" className="underline">
          removal request form
        </a>{' '}
        and we will act promptly.
      </p>
    </div>
  );
}
