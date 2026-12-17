'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipForward } from 'lucide-react';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export type StoryChapter = {
  id: number;
  chapter_number: number | null;
  title: string | null;
  audio_url: string | null;
  duration_seconds: number | null;
};

/** Interactive story player: chapter list, play/pause, speed and resume. */
export default function StoryClient({ slug, chapters }: { slug: string; chapters: StoryChapter[] }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [resumeAt, setResumeAt] = useState(0);

  // Restore saved chapter + position on mount
  useEffect(() => {
    try {
      const savedChapter = localStorage.getItem(`la-story-${slug}`);
      const savedPos = localStorage.getItem(`la-story-${slug}-pos`);
      if (savedChapter) {
        setCurrent(Number(savedChapter));
        if (savedPos) setResumeAt(Number(savedPos));
      }
    } catch {}
  }, [slug]);

  // Save position every 5 seconds while playing
  useEffect(() => {
    if (current === null || !playing) return;
    const t = setInterval(() => {
      try {
        localStorage.setItem(`la-story-${slug}-pos`, String(audioRef.current?.currentTime || 0));
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [current, playing, slug]);

  const playChapter = (idx: number, startAt = 0) => {
    const ch = chapters[idx];
    if (!ch?.audio_url) {
      alert("This chapter's audio is not available yet.");
      return;
    }
    setCurrent(idx);
    try {
      localStorage.setItem(`la-story-${slug}`, String(idx));
    } catch {}
    const a = audioRef.current;
    if (a) {
      a.src = ch.audio_url;
      a.playbackRate = rate;
      a.currentTime = startAt;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const onEnded = () => {
    // Auto-play next chapter
    if (current !== null && current + 1 < chapters.length) {
      playChapter(current + 1);
    } else {
      setPlaying(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={toggle}
          disabled={current === null}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white rounded-full px-6 py-3 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {current !== null ? (playing ? 'Pause' : 'Resume') : 'Pick a chapter'}
        </button>
        {current !== null && current + 1 < chapters.length && (
          <button
            onClick={() => playChapter(current + 1)}
            className="inline-flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <SkipForward size={14} /> Next chapter
          </button>
        )}
        <label className="text-sm flex items-center gap-2">
          Speed
          <select
            value={rate}
            onChange={(e) => {
              const r = Number(e.target.value);
              setRate(r);
              if (audioRef.current) audioRef.current.playbackRate = r;
            }}
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-transparent text-sm"
          >
            {SPEEDS.map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </select>
        </label>
      </div>

      {current !== null && resumeAt > 0 && !playing && (
        <p className="text-sm text-amber-700 dark:text-amber-400">
          Resuming chapter {current + 1} where you left off.
        </p>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Chapters</h2>
        {chapters.length === 0 && (
          <p className="text-sm text-gray-500">Chapters are being prepared for this story.</p>
        )}
        <ol className="divide-y divide-gray-200 dark:divide-gray-800 border border-gray-200 dark:border-gray-800 rounded-xl">
          {chapters.map((ch, i) => (
            <li key={ch.id}>
              <button
                onClick={() => playChapter(i)}
                className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900 ${
                  current === i ? 'bg-indigo-50 dark:bg-indigo-950' : ''
                }`}
              >
                <span className="text-sm">
                  {i + 1}. {ch.title}
                  {ch.duration_seconds ? (
                    <span className="text-xs text-gray-400 ml-2">
                      {Math.round(ch.duration_seconds / 60)} min
                    </span>
                  ) : null}
                </span>
                {current === i && playing && (
                  <span className="text-xs text-indigo-600">Playing</span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </section>

      <audio ref={audioRef} onEnded={onEnded} preload="none" />
    </>
  );
}
