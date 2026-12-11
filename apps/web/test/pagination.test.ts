import { describe, it, expect } from 'vitest';

/**
 * Pagination maths used across the app: pages = max(1, ceil(total / perPage)).
 * These mirror the formulas in /api/search, /api/stories, /api/podcasts, /api/library.
 */
function pagesFor(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

function offsetFor(page: number, perPage: number): number {
  return (Math.max(1, page) - 1) * perPage;
}

describe('pagination maths', () => {
  it('returns at least one page even for zero results', () => {
    expect(pagesFor(0, 24)).toBe(1);
  });

  it('calculates exact pages', () => {
    expect(pagesFor(48, 24)).toBe(2);
    expect(pagesFor(49, 24)).toBe(3);
    expect(pagesFor(1, 24)).toBe(1);
  });

  it('handles large totals', () => {
    expect(pagesFor(20000, 24)).toBe(834);
  });

  it('computes offsets correctly', () => {
    expect(offsetFor(1, 24)).toBe(0);
    expect(offsetFor(2, 24)).toBe(24);
    expect(offsetFor(3, 20)).toBe(40);
  });

  it('clamps page 0 and negatives to page 1', () => {
    expect(offsetFor(0, 24)).toBe(0);
    expect(offsetFor(-5, 24)).toBe(0);
  });
});

describe('search sort options', () => {
  // Mirrors the SORTS map in /api/search
  const SORTS: Record<string, Record<string, string>> = {
    popular: {
      stations: 'votes DESC, clickcount DESC',
      stories: 's.title ASC',
      podcasts: 'p.title ASC',
    },
    az: {
      stations: 'LOWER(name) ASC',
      stories: 'LOWER(s.title) ASC',
      podcasts: 'LOWER(p.title) ASC',
    },
    newest: {
      stations: 'created_at DESC',
      stories: 's.created_at DESC',
      podcasts: 'p.created_at DESC',
    },
  };

  it('falls back to popular for unknown sorts', () => {
    const sort = SORTS['bogus']?.stations || SORTS.popular.stations;
    expect(sort).toBe('votes DESC, clickcount DESC');
  });

  it('has all three kinds for every sort', () => {
    for (const key of Object.keys(SORTS)) {
      expect(Object.keys(SORTS[key]).sort()).toEqual(['podcasts', 'stations', 'stories']);
    }
  });
});
