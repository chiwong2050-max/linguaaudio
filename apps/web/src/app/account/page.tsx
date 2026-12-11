'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Download, Trash2 } from 'lucide-react';
import { deviceFetch } from '@/utils/device';

export default function AccountPage() {
  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await deviceFetch('/api/me');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const [confirming, setConfirming] = useState(false);
  const [deleteState, setDeleteState] = useState<'idle' | 'deleting' | 'error'>('idle');

  const deleteAccount = async () => {
    setDeleteState('deleting');
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      window.location.href = '/';
    } catch {
      setDeleteState('error');
    }
  };

  if (me.isLoading) return <div className="max-w-2xl mx-auto px-4 py-6">Loading…</div>;

  if (!me.data?.user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h1 className="text-2xl font-bold">My account</h1>
        <p className="text-gray-600 dark:text-gray-400">
          You're browsing as a guest — favourites and recents are saved on this device only.
        </p>
        <div className="flex gap-2">
          <Link
            href="/account/signin"
            className="bg-indigo-600 text-white rounded-full px-5 py-2.5 text-sm font-medium hover:bg-indigo-700"
          >
            Sign in
          </Link>
          <Link
            href="/account/signup"
            className="border border-gray-300 dark:border-gray-700 rounded-full px-5 py-2.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Create account
          </Link>
        </div>
        <p className="text-sm text-gray-500">
          Signing in syncs your device favourites, recents and playlists into your account.
        </p>
      </div>
    );
  }

  const user = me.data.user;
  const counts = me.data.counts;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">My account</h1>

      <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-1">
        <p className="font-medium">
          Signed in as{' '}
          <span className="text-indigo-600 dark:text-indigo-400">{user.name || user.email}</span>
        </p>
        <p className="text-sm text-gray-500">{user.email}</p>
        <p className="text-sm text-gray-500">
          {counts?.favourites || 0} favourites · {counts?.recent || 0} recent ·{' '}
          {counts?.playlists || 0} playlists
        </p>
        <Link href="/library" className="text-sm underline text-indigo-600 dark:text-indigo-400">
          My library
        </Link>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Download size={16} aria-hidden /> Download my data
        </h2>
        <p className="text-sm text-gray-500">
          Get a copy of everything stored for your account (favourites, recents, playlists) as a
          JSON file.
        </p>
        <a
          href="/api/account"
          download
          className="inline-block border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Download my data
        </a>
      </section>

      <section className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-4">
        <h2 className="text-lg font-semibold flex items-center gap-2 text-red-600 dark:text-red-400">
          <Trash2 size={16} aria-hidden /> Delete my account and data
        </h2>
        <p className="text-sm text-gray-500">
          This permanently removes your account, favourites, recents and playlists. It cannot be
          undone.
        </p>
        {confirming ? (
          <div className="flex gap-2 items-center">
            <button
              onClick={deleteAccount}
              disabled={deleteState === 'deleting'}
              className="bg-red-600 text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {deleteState === 'deleting' ? 'Deleting…' : 'Yes, delete everything'}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 rounded-full px-4 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-950"
          >
            Delete my account and data
          </button>
        )}
        {deleteState === 'error' && (
          <p className="text-sm text-red-600" role="alert">
            Could not delete. Please try again.
          </p>
        )}
      </section>
    </div>
  );
}
