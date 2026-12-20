'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

export default function KindnessForm() {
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

  return (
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
  );
}
