import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SITE_NAME, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/privacy',
  title: 'Privacy Policy',
  description: `What ${SITE_NAME} stores, why, and how to ask for deletion. We do not sell data.`,
});

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Privacy Policy' }]} />
      <h1 className="text-2xl font-bold">Privacy Policy</h1>
      <p>Last updated: December 2026</p>

      <h2 className="text-lg font-semibold">What we store</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Account details</strong> — if you create an account: your name, email address and
          a secure password hash (or your Google account id if you sign in with Google).
        </li>
        <li>
          <strong>Content you submit</strong> — feedback messages, problem reports, takedown
          requests and kind-idea suggestions, along with any contact details you choose to give.
        </li>
        <li>
          <strong>Your library</strong> — favourites, recently played stations and playlists. These
          are saved on your device without an account, or linked to your account when signed in.
        </li>
        <li>
          <strong>Basic anonymous usage</strong> — anonymous play counts so we can show popular
          stations. No personal data in these counts.
        </li>
      </ul>

      <h2 className="text-lg font-semibold">What we do not do</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>We do not sell your data, to anyone, ever.</li>
        <li>We do not run advertising trackers.</li>
        <li>
          We do not use cookies beyond the ones needed to keep you signed in and remember your
          language and accessibility choices.
        </li>
      </ul>

      <h2 className="text-lg font-semibold">Deleting your data</h2>
      <p>
        You can download or permanently delete everything stored for your account from{' '}
        <Link href="/account" className="underline">
          My account
        </Link>{' '}
        at any time. To ask for deletion of anything else (for example a feedback message), use the{' '}
        <Link href="/contact" className="underline">
          contact form
        </Link>{' '}
        and we will take care of it.
      </p>
    </div>
  );
}
