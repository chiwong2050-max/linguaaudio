import Link from 'next/link';
import sql from '@/app/api/utils/sql';
import { Sun, Heart } from 'lucide-react';
import KindnessForm from './KindnessForm';

export const revalidate = 300;

type KindnessNote = { id: number; title: string; body: string };

async function getKindnessNotes(): Promise<{ notes: KindnessNote[]; todaysIdea: KindnessNote | null }> {
  try {
    const rows = (await sql`
      SELECT id, title, body, sort_order FROM kindness_notes
      WHERE published = true ORDER BY sort_order ASC, created_at DESC LIMIT 50`) as KindnessNote[];

    // Rotate daily: pick one note based on the day of the year
    const doy = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    return { notes: rows, todaysIdea: rows.length > 0 ? rows[doy % rows.length] : null };
  } catch {
    return { notes: [], todaysIdea: null };
  }
}

export default async function KindnessPage() {
  const { notes, todaysIdea } = await getKindnessNotes();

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
      {todaysIdea && (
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
          <h2 className="text-lg font-semibold mt-2">{todaysIdea.title}</h2>
          <p className="text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-line">
            {todaysIdea.body}
          </p>
        </section>
      )}

      {notes.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">No reflections published yet.</p>
          <p className="text-sm mt-1">Kind words are being written — check back soon.</p>
        </div>
      )}

      <div className="space-y-4">
        {notes.map((n) => (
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

      <KindnessForm />
    </div>
  );
}
