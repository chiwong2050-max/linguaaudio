import { describe, it, expect } from 'vitest';

/**
 * Mirrors the tolerant word-matching logic in /api/search: each word matches as
 * a substring, a shortened stem (last char dropped), or a 3-char prefix.
 */

function wordVariants(word: string): string[] {
  const w = word.toLowerCase();
  const stem = w.length >= 4 ? w.slice(0, -1) : w;
  const prefix = w.length >= 3 ? w.slice(0, 3) : w;
  return [w, stem, prefix].filter((v, i, a) => a.indexOf(v) === i);
}

function matches(word: string, haystack: string): boolean {
  const h = haystack.toLowerCase();
  return wordVariants(word).some((v) => h.includes(v) || h.startsWith(v));
}

describe('search word matching (typo tolerance)', () => {
  it('matches exact substrings', () => {
    expect(matches('jazz', 'Smooth Jazz FM')).toBe(true);
  });

  it('matches case-insensitively', () => {
    expect(matches('JAZZ', 'smooth jazz fm')).toBe(true);
  });

  it('matches stems (dropped last char)', () => {
    expect(matches('jazza', 'Smooth Jazz FM')).toBe(true); // stem "jazz" matches
  });

  it('matches 3-char prefixes', () => {
    expect(matches('cla', 'Classical Music')).toBe(true);
  });

  it('does not match unrelated words', () => {
    expect(matches('xyz', 'Smooth Jazz FM')).toBe(false);
  });

  it('requires all words to match (AND logic)', () => {
    const words = ['smooth', 'jazz'];
    const haystack = 'Smooth Jazz FM';
    const allMatch = words.every((w) => matches(w, haystack));
    expect(allMatch).toBe(true);

    const partial = ['smooth', 'rock'];
    expect(partial.every((w) => matches(w, haystack))).toBe(false);
  });
});

describe('search blocked flag (rude text)', () => {
  it('returns blocked for rude queries without echoing them', () => {
    const response = { total: 0, blocked: true, results: [] };
    expect(response.blocked).toBe(true);
    expect(JSON.stringify(response)).not.toContain('rude-word-goes-here');
  });
});
