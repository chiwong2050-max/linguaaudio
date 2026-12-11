'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Sun, Heart, Send } from 'lucide-react';

export default function KindnessPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['kindness'],
    queryFn: async () => {
      const res = await fetch('/api/kindness');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const [idea, setIdea] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  const suggest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    try {
      const res = await fetch('/api/kindness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSent(true);
      setIdea('');
    } catch {
      setError(true);
    }
  };

  const todays = data?.todaysIdea;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Heart size={22} className="text-amber-600" aria-hidden /> Kindness corner
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Short, kind reflections to slow down with — paired with calm listening.
        </p>
      </div>

      {/* Today's kind idea — rotates daily */}
      {todays && (
        <section
          aria-labelledby="todays-idea"
          className="border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 rounded-xl p-6"
        >
          <p
            id="todays-idea"
            className="text-sm font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1.5"
          >
            <Sun size={14} aria-hidden /> Today's kind idea
          </p>
          <h2 className="text-lg font-semibold mt-2">{todays.title}</h2>
          <p className="text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-line">{todays.body}</p>
        </section>
      )}

      {isLoading && <p className="text-gray-500">Loading…</p>}

      {data?.notes?.length === 0 && !isLoading && (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">No reflections published yet.</p>
          <p className="text-sm mt-1">Kind words are being written — check back soon.</p>
        </div>
      )}

      <div className="space-y-4">
        {data?.notes?.map((n: any) => (
          <article
            key={n.id}
            className="border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 rounded-xl p-5"
          >
            <h2 className="font-semibold text-lg">{n.title}</h2>
            <p className="text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-line">{n.body}</p>
          </article>
        ))}
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Calm listening</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Gentle stations and stories, chosen for quiet moments:
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/browse?genre=classical"
            className="px-3 py-1.5 rounded-full text-sm bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
          >
            Classical music
          </Link>
          <Link
            href="/browse?genre=ambient"
            className="px-3 py-1.5 rounded-full text-sm bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200"
          >
            Ambient
          </Link>
          <Link
            href="/browse?genre=jazz"
            className="px-3 py-1.5 rounded-full text-sm bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200"
          >
            Jazz
          </Link>
          <Link
            href="/browse?genre=nature"
            className="px-3 py-1.5 rounded-full text-sm bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200"
          >
            Nature sounds
          </Link>
          <Link
            href="/stories"
            className="px-3 py-1.5 rounded-full text-sm bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
          >
            A story to listen to
          </Link>
        </div>
      </section>

      <section className="border-t border-gray-200 dark:border-gray-800 pt-6 space-y-3">
        <h2 className="text-lg font-semibold">Suggest a kind idea</h2>
        {sent ? (
          <p className="text-sm text-green-700 dark:text-green-400" role="status">
            Thank you — your idea was sent for review.
          </p>
        ) : (
          <form onSubmit={suggest} className="space-y-2">
            <label htmlFor="kind-idea" className="text-sm text-gray-600 dark:text-gray-400">
              Share a small act of kindness we could feature:
            </label>
            <textarea
              id="kind-idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              rows={3}
              required
              placeholder="e.g. Leave a kind note in a library book…"
              className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
            />
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                Could not send. Please try again.
              </p>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Send size={14} /> Send for review
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
