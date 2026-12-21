import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/faq',
  title: 'Frequently asked questions',
  description:
    'How Lingua Audio works: what it does, privacy, reporting problems, and how to reach the team. Short, honest answers.',
});

const GROUPS: { heading: string; faqs: [string, string][] }[] = [
  {
    heading: 'What Lingua Audio is',
    faqs: [
      ['Is it really free?', 'Yes. Lingua Audio is free to use, with no ads and no payments.'],
      [
        'What can I listen to here?',
        'Three things: live radio stations from around the world, public-domain audiobook stories from LibriVox, and podcasts from public RSS feeds.',
      ],
      [
        'Do you host the audio?',
        'No. We link to public radio streams, LibriVox public-domain audiobooks, and podcasts\u2019 own public feeds. Audio always streams from the original publisher.',
      ],
      [
        'Is it family-friendly?',
        'We aim for calm, kind and uplifting listening. Explicit podcasts are hidden, stories are checked for family-friendly titles, and we respond quickly to reports about unsuitable content.',
      ],
    ],
  },
  {
    heading: 'How it works',
    faqs: [
      [
        'Why won\u2019t some stations play?',
        'Some stations only offer insecure (http) streams or go offline. We mark stations as broken after repeated failed checks and hide them until a later check passes.',
      ],
      [
        'Can I save stations?',
        'Yes \u2014 tap the heart on any station. Favourites are saved on your device, and if you sign in they sync to your account.',
      ],
      [
        'Do I need an account?',
        'No. Favourites, recently played and playlists work without signing in \u2014 they are saved on your device. Signing in (email or Google) syncs them across devices.',
      ],
      [
        'What are playlists?',
        'A playlist is a list of stations you put together. You can rename it, reorder it, and share a read-only link with others. Up to 50 stations per playlist and 20 playlists per person.',
      ],
      [
        'Can I listen to stories and podcasts at different speeds?',
        'Yes. Both stories and podcasts support playback speeds from 0.75x to 2x, and your position is saved so you can pick up where you left off.',
      ],
      [
        'Does it work on a phone?',
        'Yes, the site is designed mobile-first and works on phones, tablets and desktops.',
      ],
    ],
  },
  {
    heading: 'Privacy',
    faqs: [
      [
        'What data do you store about me?',
        'Without an account: a random device id in your browser, plus your favourites, recently played and playlists. With an account: your name, email and the same library data, linked to your account.',
      ],
      [
        'Can I download or delete my data?',
        'Yes. In My account you can download everything we store about you as a JSON file, or delete your account and all its data permanently.',
      ],
    ],
  },
  {
    heading: 'Problems and contact',
    faqs: [
      [
        'How do I report a station that doesn\u2019t work?',
        'On the station page, use the \u201cReport a problem\u201d link and choose \u201cNot playing\u201d. Reported stations are checked with priority.',
      ],
      [
        'How do I request a takedown?',
        'On the station page, use \u201cReport a problem\u201d and choose \u201cTakedown request\u201d. The station is hidden immediately while we review your request.',
      ],
      [
        'How do I contact the team?',
        'Use the \u201cReport a problem / Suggest an idea\u201d form in the footer of any page, or the contact page. We read everything and reply where we can.',
      ],
    ],
  },
];

export default function FAQPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: GROUPS.flatMap((g) =>
      g.faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      }))
    ),
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'FAQ' }]} />
      <h1 className="text-2xl font-bold">Frequently asked questions</h1>
      {GROUPS.map((g) => (
        <section key={g.heading} className="space-y-3">
          <h2 className="text-lg font-semibold">{g.heading}</h2>
          {g.faqs.map(([q, a]) => (
            <div key={q}>
              <h3 className="font-medium">{q}</h3>
              <p className="text-gray-600 dark:text-gray-400">{a}</p>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
