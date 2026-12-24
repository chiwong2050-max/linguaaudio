'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePlayer } from './PlayerContext';
import { useLocale } from './LocaleContext';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Moon,
  Keyboard,
  X,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

function formatRemaining(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function BottomPlayer() {
  const p = usePlayer();
  const { t } = useLocale();
  const [showHelp, setShowHelp] = useState(false);
  const [showSleep, setShowSleep] = useState(false);

  // Fetch similar stations only while an error is showing
  const similar = useQuery({
    queryKey: ['similar', p.station?.slug],
    queryFn: async () => {
      const res = await fetch(`/api/stations/${p.station?.slug}/similar`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    enabled: Boolean(p.error && p.station),
  });

  // Close the help dialog with Escape
  useEffect(() => {
    if (!showHelp) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowHelp(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showHelp]);

  if (!p.station) return null;

  const statusText = p.isBuffering
    ? t('player.buffering')
    : p.isPlaying
      ? t('player.playing')
      : t('player.paused');

  return (
    <div
      id="player"
      aria-label={t('player.audioPlayer')}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur"
    >
      {/* Screen reader announcements for state changes */}
      <p aria-live="polite" className="sr-only">
        {p.announcement}
      </p>

      {p.error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <AlertTriangle size={16} aria-hidden />
            <span className="flex-1 min-w-[12rem]">{p.error}</span>
            <button onClick={p.tryAnother} className="underline font-medium px-2 py-1">
              {t('player.tryAnother')}
            </button>
            <button
              onClick={p.dismissError}
              aria-label={t('player.dismissError')}
              className="px-2 py-1"
            >
              <X size={14} aria-hidden />
            </button>
          </div>
          {similar.data?.stations?.length > 0 && (
            <div className="mt-2 pt-2 border-t border-red-200 dark:border-red-900">
              <p className="text-xs font-medium mb-1">{t('player.similarSuggest')}</p>
              <div className="flex flex-wrap gap-2">
                {similar.data.stations.map((s: any) => (
                  <button
                    key={s.id}
                    onClick={() => p.play(s)}
                    className="border border-red-300 dark:border-red-800 rounded-full px-3 py-1 text-xs hover:bg-red-100 dark:hover:bg-red-900"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 px-3 py-2 max-w-5xl mx-auto">
        {/* Station logo with fallback */}
        {p.station.favicon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.station.favicon}
            alt={`${p.station.name} radio logo`}
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            className="w-10 h-10 rounded object-cover bg-gray-100 dark:bg-gray-800"
          />
        ) : (
          <div className="w-10 h-10 rounded bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold">
            {p.station.name.charAt(0)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
            {t('player.nowPlaying')}
          </p>
          <Link
            href={`/station/${p.station.slug}`}
            className="block truncate font-medium hover:underline"
          >
            {p.station.name}
          </Link>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {statusText}
            {p.sleepMinutes && p.sleepRemaining !== null
              ? ` · ${formatRemaining(p.sleepRemaining)} ${t('player.remaining')}`
              : ''}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {/* Play / pause with loading spinner */}
          <button
            onClick={p.toggle}
            aria-label={p.isPlaying ? t('player.pause') : t('player.play')}
            className="p-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {p.isBuffering ? (
              <Loader2
                size={22}
                style={{ animation: 'la-spin 1s linear infinite' }}
                className="text-indigo-500"
                aria-hidden
              />
            ) : p.isPlaying ? (
              <Pause size={22} aria-hidden />
            ) : (
              <Play size={22} aria-hidden />
            )}
          </button>
          <button
            onClick={p.stop}
            aria-label={t('player.stop')}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Square size={18} aria-hidden />
          </button>
          <button
            onClick={p.toggleMute}
            aria-label={p.muted ? t('player.unmute') : t('player.mute')}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {p.muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={p.muted ? 0 : p.volume}
            onChange={(e) => p.setVolume(Number(e.target.value))}
            aria-label={t('player.volume')}
            aria-valuetext={`${Math.round((p.muted ? 0 : p.volume) * 100)} percent`}
            className="hidden sm:block w-20 accent-indigo-600"
          />
          <div className="relative">
            <button
              onClick={() => setShowSleep((s) => !s)}
              aria-label={t('player.sleepTimer')}
              aria-expanded={showSleep}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Moon size={18} aria-hidden />
            </button>
            {showSleep && (
              <div
                className="absolute bottom-12 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 w-44"
                role="menu"
              >
                <p className="text-xs font-medium px-2 pb-1">{t('player.sleepTimer')}</p>
                {[15, 30, 60].map((m) => (
                  <button
                    key={m}
                    role="menuitem"
                    onClick={() => {
                      p.setSleepTimer(m);
                      setShowSleep(false);
                    }}
                    className={`block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm ${
                      p.sleepMinutes === m ? 'text-indigo-600 dark:text-indigo-400 font-medium' : ''
                    }`}
                  >
                    {m} {t('player.minutes')}
                  </button>
                ))}
                <button
                  role="menuitem"
                  onClick={() => {
                    p.setSleepTimer(null);
                    setShowSleep(false);
                  }}
                  className="block w-full text-left px-2 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                >
                  {t('player.cancelTimer')}
                </button>
                {p.sleepMinutes && (
                  <p className="px-2 pt-1 text-xs text-gray-500">
                    {p.sleepRemaining !== null
                      ? `${formatRemaining(p.sleepRemaining)} ${t('player.remaining')}`
                      : ''}
                  </p>
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => setShowHelp(true)}
            aria-label={t('player.shortcuts')}
            aria-haspopup="dialog"
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Keyboard size={18} aria-hidden />
          </button>
        </div>
      </div>

      {/* Keyboard shortcuts help dialog */}
      {showHelp && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-4"
          onClick={() => setShowHelp(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('player.shortcuts')}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-5 w-full max-w-sm space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">{t('player.shortcuts')}</h2>
              <button
                onClick={() => setShowHelp(false)}
                aria-label={t('player.closeShortcuts')}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-300">
              <li className="flex justify-between gap-4">
                <span>{t('player.playPause')}</span>
                <kbd className="border border-gray-300 dark:border-gray-600 rounded px-2 py-0.5 text-xs">
                  Space
                </kbd>
              </li>
              <li className="flex justify-between gap-4">
                <span>{t('player.muteUnmute')}</span>
                <kbd className="border border-gray-300 dark:border-gray-600 rounded px-2 py-0.5 text-xs">
                  M
                </kbd>
              </li>
              <li className="flex justify-between gap-4">
                <span>{t('player.volumeUpDown')}</span>
                <span className="flex gap-1">
                  <kbd className="border border-gray-300 dark:border-gray-600 rounded px-2 py-0.5 text-xs">
                    ↑
                  </kbd>
                  <kbd className="border border-gray-300 dark:border-gray-600 rounded px-2 py-0.5 text-xs">
                    ↓
                  </kbd>
                </span>
              </li>
            </ul>
            <p className="text-xs text-gray-400">{t('player.shortcutsIgnored')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
