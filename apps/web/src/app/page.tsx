import type { Metadata } from 'next';
import Link from 'next/link';
import HomeClient from './HomeClient';
import {
  getFeaturedStations,
  getTopCountries,
  getTopGenres,
  getTopLanguages,
} from '@/lib/catalog';
import { SITE_NAME, urlFor, alternatesFor } from '@/lib/site';

// Revalidate so the server-rendered stations, countries and languages stay
// fresh while the page is still served from cache.
export const revalidate = 300;

export const metadata: Metadata = {
  title: `${SITE_NAME} — free radio, stories and podcasts`,
  description:
    'Lingua Audio is free live radio, public-domain audiobook stories and podcasts from around the world. Family-friendly, accessible, no account needed.',
  alternates: { canonical: urlFor('/'), languages: alternatesFor('/') },
};

const FAQS: [string, string][] = [
  [
    'Is Lingua Audio free?',
    'Yes. Lingua Audio is free to use, and you do not need an account to start listening.',
  ],
  [
    'What can I listen to?',
    'Three things: live radio stations from around the world, public-domain audiobook stories from LibriVox, and podcasts from public RSS feeds.',
  ],
  [
    'Do you host the audio?',
    'No. We link to public radio streams, LibriVox public-domain audiobooks and podcasts\u2019 own public feeds, so the audio always streams from the original publisher.',
  ],
  [
    'Do I need an account?',
    'No. Favourites, recently played and playlists work without signing in \u2014 they are saved on your device. Signing in (email or Google) syncs them across devices.',
  ],
  [
    'Can I slow down or speed up playback?',
    'Yes. Stories and podcasts play from 0.75x to 2x, and your position is saved so you can continue where you left off.',
  ],
  [
    'Does it work on a phone?',
    'Yes \u2014 the site is designed mobile-first and works on phones, tablets and desktops.',
  ],
];

const linkClass = 'underline text-indigo-600 dark:text-indigo-400';

export default async function Home() {
  const [stations, countries, genres, languages] = await Promise.all([
    getFeaturedStations(12),
    getTopCountries(24),
    getTopGenres(18),
    getTopLanguages(18),
  ]);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <>
      <HomeClient
        initialFeatured={stations}
        initialCountries={countries}
        initialGenres={genres}
        initialLanguages={languages}
      />
      <section className="max-w-5xl mx-auto px-4 pb-10 space-y-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">What is Lingua Audio?</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Lingua Audio is a free website for listening to the world while you learn a language.
            It gathers three kinds of audio in one place: live radio stations from many countries,
            public-domain audiobook stories read by volunteers, and podcasts from open public
            feeds. There is nothing to buy and nothing to install \u2014 you open the site, press
            play, and listen in your browser.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Free radio, stories and podcasts in one place</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Live radio shows how a language is really spoken today: news bulletins, talk shows,
            sport and music. <Link href="/stories" className={linkClass}>Stories</Link> are slower
            and clearly narrated, which helps when you are still building vocabulary.{' '}
            <Link href="/podcasts" className={linkClass}>Podcasts</Link> sit in between, with real
            conversations on topics you choose. Because the audio comes from the original
            broadcasters and publishers, you hear genuine voices and accents from around the world
            instead of a single scripted course.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">How to choose a language and a level</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Start with the browse sections.{' '}
            <Link href="/language" className={linkClass}>Browse by language</Link> shows which
            languages have stations, and{' '}
            <Link href="/radio" className={linkClass}>Browse by country</Link> sorts them by where
            they broadcast, so you can choose a familiar accent or a completely new one. You do not
            need to be fluent to begin. If live radio feels too fast, pick something gentler \u2014
            a narrated story, or a music or talk station rather than the news. Stories and podcasts
            include playback controls from 0.75x to 2x, so you can slow a passage down, pause,
            repeat it, and continue exactly where you left off.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">How to use it, step by step</h3>
          <ol className="list-decimal pl-5 space-y-1 text-gray-600 dark:text-gray-400">
            <li>
              Pick a language, country or genre from the browse sections, or type in the search box
              at the top.
            </li>
            <li>Choose a radio station, a story or a podcast from the list.</li>
            <li>
              Press play \u2014 the player stays at the bottom of the screen while you keep
              browsing.
            </li>
            <li>
              Tap the heart to save anything you like. Favourites stay on your device, and signing
              in syncs them across devices.
            </li>
            <li>
              Come back any time; your saved and recently played items are waiting in My library.
            </li>
          </ol>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Who Lingua Audio helps</h3>
          <p className="text-gray-600 dark:text-gray-400">
            It is built for anyone who wants to hear a language as it is really used: students
            revising for exams, people who have moved to a new country, travellers preparing for a
            trip, families raising bilingual children, and teachers looking for authentic listening
            material for a class. It also suits anyone who simply wants calm, family-friendly
            listening from around the world. You do not need an account to start, and it works on
            phones, tablets and computers.
          </p>
        </div>

        <div className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-6">
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          {FAQS.map(([q, a]) => (
            <div key={q} className="space-y-1">
              <h3 className="font-medium">{q}</h3>
              <p className="text-gray-600 dark:text-gray-400">{a}</p>
            </div>
          ))}
          <p className="text-sm text-gray-600 dark:text-gray-400">
            More questions and answers are on the{' '}
            <Link href="/faq" className={linkClass}>
              FAQ page
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
