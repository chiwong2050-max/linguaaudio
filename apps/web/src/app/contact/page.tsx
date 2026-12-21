'use client';

import { useState } from 'react';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function ContactPage() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [form, setForm] = useState({ type: 'general', message: '', contact: '' });

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, page: '/contact' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('sent');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent')
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-4">Contact</h1>
        <p
          className="text-green-700 dark:text-green-400 font-medium"
          role="status"
          aria-live="polite"
        >
          Thanks, we got it. We will reply if you left contact details.
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          While you wait, the{' '}
          <Link href="/faq" className="underline">
            FAQ
          </Link>{' '}
          may already answer your question.
        </p>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Contact' }]} />
      <h1 className="text-2xl font-bold">Contact</h1>
      <p>Questions, ideas, or a removal request as a rights holder — send us a note.</p>

      <form onSubmit={send} className="space-y-3">
        <label className="block text-sm font-medium" htmlFor="c-type">
          What is this about?
        </label>
        <select
          id="c-type"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 bg-transparent text-sm min-h-[44px]"
        >
          <option value="general">General question</option>
          <option value="suggestion">Suggestion</option>
          <option value="removal">Removal request (rights holders)</option>
        </select>

        {form.type === 'removal' && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Please include the station or show name, the link, and proof that you hold the rights.
            We act promptly on valid requests.
          </p>
        )}

        <label className="block text-sm font-medium" htmlFor="c-msg">
          Your message
        </label>
        <textarea
          id="c-msg"
          required
          rows={5}
          maxLength={1000}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value.slice(0, 1000) })}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-3 bg-transparent text-sm"
          placeholder="Your message"
        />
        <label className="block text-sm font-medium" htmlFor="c-email">
          Your email (optional)
        </label>
        <input
          type="email"
          id="c-email"
          value={form.contact}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-3 bg-transparent text-sm min-h-[44px]"
          placeholder="Only used to reply to you"
        />
        {state === 'error' && (
          <p
            className="text-sm text-red-600 dark:text-red-400 font-medium"
            role="alert"
            aria-live="assertive"
          >
            Sorry, sending failed. Your text is still here — please try again.
          </p>
        )}
        <button
          type="submit"
          disabled={state === 'sending'}
          className="bg-indigo-600 text-white rounded-full px-6 py-3 font-medium hover:bg-indigo-700 disabled:opacity-50 min-h-[44px]"
        >
          {state === 'sending' ? 'Sending…' : 'Send'}
        </button>
      </form>

      <section className="space-y-2 pt-2">
        <h2 className="text-lg font-semibold">What this page is for</h2>
        <p className="text-gray-600 dark:text-gray-400">
          This is the one place to reach the people who run Lingua Audio. We are a small team, so a
          clear message with the page or link involved helps us fix things faster. You do not need
          an account to write to us.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Good things to write about</h2>
        <ul className="list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-400">
          <li>A station, story or podcast that will not play, or a link that has gone dead.</li>
          <li>A removal request, if you hold the rights to something we link to.</li>
          <li>Content that seems unsuitable for a family audience, so we can review it.</li>
          <li>An idea for a feature, a genre or a language you would like to see.</li>
          <li>
            A barrier that made the site hard to use on your device, keyboard or screen reader.
          </li>
          <li>A question about your account or the data we store.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Quick answers before you send</h2>
        <ul className="list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-400">
          <li>
            How favourites, playlists and accounts work is covered in the{' '}
            <Link href="/faq" className="underline">
              FAQ
            </Link>
            .
          </li>
          <li>
            Contrast, larger text, reduced motion and keyboard shortcuts are described on the{' '}
            <Link href="/accessibility" className="underline">
              Accessibility
            </Link>{' '}
            page.
          </li>
          <li>
            What we store, and how to export or delete it, is in the{' '}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            . You can manage your data yourself in{' '}
            <Link href="/account" className="underline">
              My account
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">What happens next</h2>
        <p className="text-gray-600 dark:text-gray-400">
          We read every message. Reports about broken audio are checked with priority, and takedown
          requests are hidden from the site while we review them. If you leave an email address we
          reply when we can. Without one we can still act on your report, but we cannot write back.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Rights holders</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Choose “Removal request” in the form above and include the station or show name, the link,
          and proof that you hold the rights. We do not host audio ourselves; we remove the link to
          the source, and we act promptly on valid requests.
        </p>
      </section>
    </div>
  );
}
