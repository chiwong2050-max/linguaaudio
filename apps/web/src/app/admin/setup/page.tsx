'use client';

import { useState } from 'react';

/** One-time setup: promote the first signed-in user to admin with ADMIN_SETUP_SECRET. */
export default function AdminSetupPage() {
  const [secret, setSecret] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('saving');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || `HTTP ${res.status}`);
      setState('done');
    } catch (err: any) {
      setMessage(err.message);
      setState('error');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold">Admin setup</h1>
      {state === 'done' ? (
        <p className="text-green-700 dark:text-green-400" role="status">
          You are now an admin.{' '}
          <a href="/admin" className="underline">
            Go to the admin area
          </a>
          .
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            This one-time setup makes the first signed-in user an admin. Enter the{' '}
            <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">ADMIN_SETUP_SECRET</code>{' '}
            from the server environment.
          </p>
          <input
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            required
            aria-label="Setup secret"
            className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-3 bg-transparent text-sm min-h-[44px]"
            placeholder="Setup secret"
          />
          {state === 'error' && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={state === 'saving'}
            className="bg-indigo-600 text-white rounded-full px-5 py-3 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 min-h-[44px]"
          >
            {state === 'saving' ? 'Checking…' : 'Become admin'}
          </button>
        </form>
      )}
    </div>
  );
}
