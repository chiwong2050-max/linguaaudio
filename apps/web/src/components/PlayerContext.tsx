'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { deviceFetch } from '@/utils/device';

export type PlayerStation = {
  id: number;
  slug: string;
  name: string;
  favicon?: string | null;
  country?: string | null;
  countrycode?: string | null;
};

type PlayerState = {
  station: PlayerStation | null;
  isPlaying: boolean;
  isBuffering: boolean;
  error: string | null;
  volume: number;
  muted: boolean;
  sleepMinutes: number | null;
  sleepRemaining: number | null;
  announcement: string;
  play: (s: PlayerStation) => void;
  toggle: () => void;
  stop: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setSleepTimer: (m: number | null) => void;
  tryAnother: () => void;
  dismissError: () => void;
};

const PlayerContext = createContext<PlayerState | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}

function streamUrlFor(s: PlayerStation) {
  return `/api/audio-proxy/${s.id}`;
}

const VOLUME_KEY = 'la-volume';
const MUTED_KEY = 'la-muted';

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [station, setStation] = useState<PlayerStation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [sleepRemaining, setSleepRemaining] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Refs for use inside stable callbacks
  const retryRef = useRef(0);
  const currentRef = useRef<PlayerStation | null>(null);
  const volumeRef = useRef(0.8);
  const mutedRef = useRef(false);
  const historyRef = useRef<PlayerStation[]>([]);
  const sleepDeadlineRef = useRef<number | null>(null);

  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = new Audio();
  }
  const audio = audioRef.current;

  const announce = useCallback((msg: string) => {
    setAnnouncement(msg === '' ? ' ' : msg);
  }, []);

  // Restore remembered volume and mute state after mount (avoids hydration mismatch)
  useEffect(() => {
    try {
      const v = parseFloat(localStorage.getItem(VOLUME_KEY) || '');
      if (!Number.isNaN(v) && v >= 0 && v <= 1) {
        setVolumeState(v);
        volumeRef.current = v;
        if (audio) audio.volume = v;
      }
      const m = localStorage.getItem(MUTED_KEY);
      if (m === '1') {
        setMuted(true);
        mutedRef.current = true;
        if (audio) audio.muted = true;
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, [audio]);

  const applyVolume = useCallback(
    (v: number) => {
      setVolumeState(v);
      volumeRef.current = v;
      if (audio) audio.volume = v;
      try {
        localStorage.setItem(VOLUME_KEY, String(v));
      } catch {}
      if (v > 0 && mutedRef.current) {
        setMuted(false);
        mutedRef.current = false;
        if (audio) audio.muted = false;
        try {
          localStorage.setItem(MUTED_KEY, '0');
        } catch {}
      }
    },
    [audio]
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      mutedRef.current = next;
      if (audio) audio.muted = next;
      try {
        localStorage.setItem(MUTED_KEY, next ? '1' : '0');
      } catch {}
      announce(next ? 'Muted' : 'Unmuted');
      return next;
    });
  }, [audio, announce]);

  const startStream = useCallback(
    (s: PlayerStation) => {
      if (!audio) return;
      setError(null);
      setIsBuffering(true);
      setStation(s);
      currentRef.current = s;
      announce(`Loading ${s.name}`);
      audio.src = streamUrlFor(s);
      audio.volume = mutedRef.current ? 0 : volumeRef.current;
      audio.play().catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
        setError(`Could not play ${s.name}. The stream may be offline.`);
        announce(`Could not play ${s.name}`);
      });
      fetch('/api/plays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stationId: s.id }),
      }).catch(() => {});
      deviceFetch('/api/recent-plays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stationId: s.id }),
      }).catch(() => {});
    },
    [audio, announce]
  );

  const play = useCallback(
    (s: PlayerStation) => {
      retryRef.current = 0;
      historyRef.current = [s, ...historyRef.current.filter((h) => h.id !== s.id)].slice(0, 10);
      startStream(s);
    },
    [startStream]
  );

  const toggle = useCallback(() => {
    if (!audio || !station) return;
    if (isPlaying) {
      audio.pause();
      announce('Paused');
    } else {
      setIsBuffering(true);
      audio.play().catch(() => {
        setIsBuffering(false);
        setError(`Could not resume ${station.name}.`);
      });
    }
  }, [audio, station, isPlaying, announce]);

  const stop = useCallback(() => {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setStation(null);
    currentRef.current = null;
    setIsPlaying(false);
    setIsBuffering(false);
    setError(null);
    setSleepMinutes(null);
    sleepDeadlineRef.current = null;
    setSleepRemaining(null);
    announce('Player stopped');
  }, [audio, announce]);

  const setSleepTimer = useCallback(
    (m: number | null) => {
      setSleepMinutes(m);
      sleepDeadlineRef.current = m ? performance.now() + m * 60000 : null;
      setSleepRemaining(m ? m * 60 : null);
      announce(m ? `Sleep timer set for ${m} minutes` : 'Sleep timer cancelled');
    },
    [announce]
  );

  const tryAnother = useCallback(() => {
    const other = historyRef.current.find((h) => h.id !== currentRef.current?.id);
    if (other) {
      play(other);
    } else {
      setError(null);
      stop();
    }
  }, [play, stop]);

  const dismissError = useCallback(() => setError(null), []);

  // Wire audio events, with one automatic retry on failure
  useEffect(() => {
    if (!audio) return;
    const onPlaying = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setError(null);
      retryRef.current = 0;
      if (currentRef.current) announce(`Now playing ${currentRef.current.name}`);
    };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsBuffering(true);
    const onStalled = () => setIsBuffering(true);
    const onError = () => {
      const s = currentRef.current;
      setIsBuffering(false);
      setIsPlaying(false);
      if (!s) return;
      if (retryRef.current < 1) {
        // Retry once before giving up
        retryRef.current += 1;
        announce(`Retrying ${s.name}`);
        setTimeout(() => {
          if (currentRef.current?.id === s.id) startStream(s);
        }, 800);
      } else {
        setError(`Sorry, ${s.name} could not play. The stream may be offline.`);
        announce(`Sorry, ${s.name} could not play`);
      }
    };
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('stalled', onStalled);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('stalled', onStalled);
      audio.removeEventListener('error', onError);
    };
  }, [audio, startStream, announce]);

  // Sleep timer tick
  useEffect(() => {
    if (!sleepMinutes) return;
    const t = setInterval(() => {
      const deadline = sleepDeadlineRef.current;
      if (!deadline) return;
      const remaining = Math.round((deadline - performance.now()) / 1000);
      if (remaining <= 0) {
        if (audio) audio.pause();
        setSleepMinutes(null);
        sleepDeadlineRef.current = null;
        setSleepRemaining(null);
        announce('Sleep timer finished, playback paused');
      } else {
        setSleepRemaining(remaining);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [sleepMinutes, audio, announce]);

  // Media Session (lock screen controls)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !station) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: station.name,
      artist: station.country || 'Lingua Audio',
      album: 'Lingua Audio',
      artwork: station.favicon ? [{ src: station.favicon, sizes: '512x512' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => toggle());
    navigator.mediaSession.setActionHandler('pause', () => toggle());
    navigator.mediaSession.setActionHandler('stop', () => stop());
  }, [station, toggle, stop]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT'
      )
        return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggle();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyVolume(Math.min(1, Math.round((volumeRef.current + 0.1) * 10) / 10));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyVolume(Math.max(0, Math.round((volumeRef.current - 0.1) * 10) / 10));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, toggleMute, applyVolume]);

  const value = useMemo(
    () => ({
      station,
      isPlaying,
      isBuffering,
      error,
      volume,
      muted,
      sleepMinutes,
      sleepRemaining,
      announcement,
      hydrated,
      play,
      toggle,
      stop,
      setVolume: applyVolume,
      toggleMute,
      setSleepTimer,
      tryAnother,
      dismissError,
    }),
    [
      station,
      isPlaying,
      isBuffering,
      error,
      volume,
      muted,
      sleepMinutes,
      sleepRemaining,
      announcement,
      hydrated,
      play,
      toggle,
      stop,
      applyVolume,
      toggleMute,
      setSleepTimer,
      tryAnother,
      dismissError,
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
