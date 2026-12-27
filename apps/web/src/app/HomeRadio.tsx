'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePlayer, PlayerStation } from '@/components/PlayerContext';

type Taxon = { code?: string; name: string; tag?: string; station_count: number };
type Station = PlayerStation & { country?: string | null; tags?: string | null; bitrate?: number | null };

const QUICK_LANGS = ['English', 'Spanish', 'French', 'Arabic', 'Portuguese', 'German', 'Italian', 'Hindi', 'Chinese', 'Japanese', 'Korean', 'Greek'];
const TIMER_OPTIONS = [5, 10, 15, 30];

function langSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, '-');
}

export default function HomeRadio({ languages = [] }: { languages?: Taxon[] }) {
  const p = usePlayer();
  const [lang, setLang] = useState('English');
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [surpriseBusy, setSurpriseBusy] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const chips = useMemo(() => {
    const names = languages.map((l) => l.name);
    const ordered = QUICK_LANGS.filter((n) => names.length === 0 || names.includes(n));
    return ordered.length ? ordered : QUICK_LANGS;
  }, [languages]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch('/api/stations?language=' + encodeURIComponent(lang.toLowerCase()) + '&sort=popular')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((data) => {
        if (!cancelled) setStations(Array.isArray(data.stations) ? data.stations : []);
      })
      .catch(() => {
        if (!cancelled) setStations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    if (timer === null || left === null) return;
    if (left <= 0) {
      setTimer(null);
      setLeft(null);
      setDone(true);
      return;
    }
    const id = window.setTimeout(() => setLeft((v) => (v === null ? null : v - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timer, left, p]);

  const surprise = () => {
    if (!stations.length) return;
    setSurpriseBusy(true);
    const pool = stations.filter((s) => s.id !== p.station?.id);
    const pick = (pool.length ? pool : stations)[Math.floor(Math.random() * (pool.length ? pool.length : stations.length))];
    p.play(pick);
    window.setTimeout(() => setSurpriseBusy(false), 600);
  };

  const startTimer = (m: number) => {
    setDone(false);
    if (timer === m) {
      setTimer(null);
      setLeft(null);
      p.setSleepTimer(null);
      return;
    }
    setTimer(m);
    setLeft(m * 60);
    p.setSleepTimer(m);
  };

  const mmss = left === null ? '' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');

  return (
    <section className="gb33-radio" aria-labelledby="gb33-radio-title">
      <div className="gb33-radio-head">
        <h2 id="gb33-radio-title">📻 Instant Language Radio</h2>
        <button type="button" className="gb33-surprise" onClick={surprise} disabled={!stations.length || surpriseBusy}>
          🎲 Surprise Station
        </button>
      </div>
      <div className="gb33-lang-chips" role="group" aria-label="Choose a language">
        {chips.map((name) => (
          <button
            key={name}
            type="button"
            className={'gb33-lang' + (lang === name ? ' is-on' : '')}
            aria-pressed={lang === name}
            onClick={() => setLang(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="gb33-now" role="status" aria-live="polite">
        {p.station ? (p.isPlaying ? '▶ Playing: ' : '⏸ Paused: ') + p.station.name : loading ? 'Loading ' + lang + ' stations…' : stations.length + ' ' + lang + ' stations · tap ▶ to listen'}
      </p>
      <ul className="gb33-station-list">
        {stations.slice(0, 4).map((s) => (
          <li key={s.id} className={'gb33-station' + (p.station?.id === s.id ? ' is-current' : '')}>
            <button type="button" className="gb33-play" onClick={() => p.play(s)} aria-label={'Play ' + s.name}>
              ▶
            </button>
            <span className="gb33-station-text">
              <Link href={'/station/' + s.slug}>{s.name}</Link>
              <small>{s.country || ''}</small>
            </span>
          </li>
        ))}
      </ul>
      {!loading && stations.length === 0 ? <p className="gb33-now">No stations found for {lang}.</p> : null}
      <Link className="gb33-all-lang" href={'/language/' + langSlug(lang)}>
        All {lang} stations →
      </Link>

      <div className="gb33-timer" aria-labelledby="gb33-timer-title">
        <div className="gb33-radio-head">
          <h2 id="gb33-timer-title">⏱️ Daily Listening Timer</h2>
          <span className="gb33-timer-left" role="status" aria-live="polite">
            {left !== null ? mmss + ' left' : done ? 'Session done ✓' : 'Pick minutes'}
          </span>
        </div>
        <div className="gb33-lang-chips" role="group" aria-label="Listening timer minutes">
          {TIMER_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              className={'gb33-lang' + (timer === m ? ' is-on' : '')}
              aria-pressed={timer === m}
              onClick={() => startTimer(m)}
            >
              {m} min
            </button>
          ))}
        </div>
        <p className="gb33-timer-note">Plays, then pauses automatically when the timer ends. Tap the same time again to cancel.</p>
      </div>
    </section>
  );
}
