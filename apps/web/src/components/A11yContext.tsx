'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';

type A11yState = {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  setHighContrast: (v: boolean) => void;
  setLargeText: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
};

const A11yContext = createContext<A11yState | null>(null);

const HC_KEY = 'la-contrast';
const LT_KEY = 'la-largetext';
const RM_KEY = 'la-reduced-motion';

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHc] = useState(false);
  const [largeText, setLt] = useState(false);
  const [reducedMotion, setRm] = useState(false);

  // Restore saved preferences after mount
  useEffect(() => {
    try {
      setHc(localStorage.getItem(HC_KEY) === '1');
      setLt(localStorage.getItem(LT_KEY) === '1');
      setRm(localStorage.getItem(RM_KEY) === '1');
    } catch {}
  }, []);

  // Apply classes to <html> whenever a preference changes
  useEffect(() => {
    document.documentElement.classList.toggle('la-contrast', highContrast);
    try {
      localStorage.setItem(HC_KEY, highContrast ? '1' : '0');
    } catch {}
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.classList.toggle('la-largetext', largeText);
    try {
      localStorage.setItem(LT_KEY, largeText ? '1' : '0');
    } catch {}
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle('la-reduced-motion', reducedMotion);
    try {
      localStorage.setItem(RM_KEY, reducedMotion ? '1' : '0');
    } catch {}
  }, [reducedMotion]);

  const value = useMemo(
    () => ({
      highContrast,
      largeText,
      reducedMotion,
      setHighContrast: setHc,
      setLargeText: setLt,
      setReducedMotion: setRm,
    }),
    [highContrast, largeText, reducedMotion]
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error('useA11y must be used inside A11yProvider');
  return ctx;
}
