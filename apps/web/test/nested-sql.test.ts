import { describe, it, expect } from 'vitest';
import sql from '@/app/api/utils/sql';

/**
 * Regression tests for nested sql`...` fragments.
 *
 * Routes like /api/library, /api/recent-plays, /api/favourites and
 * /api/playlists build a dynamic owner clause with sql`...` and interpolate it
 * into a larger sql`...` query. The query builder must flatten that fragment
 * into the outer query (renumbering $1, $2, ...) instead of binding the
 * fragment object as a single parameter, which Postgres rejects with
 * "invalid input syntax for type boolean".
 */

/** Every value bound as a parameter must be a plain SQL scalar, never an object or fragment. */
function expectScalarParams(params: unknown[]) {
  for (const value of params) {
    const scalar =
      value === null ||
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean';
    expect(scalar, `parameter was not a scalar: ${String(value)}`).toBe(true);
  }
}

/** Placeholders must be sequential ($1..$n) and match the number of parameters. */
function expectPlaceholders(text: string, params: unknown[]) {
  const found = [...text.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
  const expected = Array.from({ length: params.length }, (_v, i) => i + 1);
  expect(found).toEqual(expected);
}

describe('nested sql fragments are flattened', () => {
  it('library favourites (user branch)', () => {
    const userId = 'user-1';
    const favOwner = sql`f.user_id = ${userId}`;
    const q = sql`
      SELECT s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes
      FROM favourites f JOIN stations s ON s.id = f.station_id
      WHERE ${favOwner} ORDER BY f.created_at DESC LIMIT ${24} OFFSET ${0}`;

    expect(q.text).toContain(
      'WHERE f.user_id = $1 ORDER BY f.created_at DESC LIMIT $2 OFFSET $3'
    );
    expect(q.text).not.toContain('[object');
    expect(q.params).toEqual(['user-1', 24, 0]);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('library playlists (device branch)', () => {
    const plOwner = sql`p.owner_device_id = ${'device-1'}`;
    const q = sql`SELECT COUNT(*)::int AS c FROM playlists p WHERE ${plOwner}`;

    expect(q.text).toBe('SELECT COUNT(*)::int AS c FROM playlists p WHERE p.owner_device_id = $1');
    expect(q.params).toEqual(['device-1']);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('recent-plays keeps the fragment before later parameters', () => {
    const owner = sql`rp.user_id = ${'user-2'}`;
    const q = sql`
      SELECT DISTINCT ON (rp.station_id)
        s.id, s.slug, s.name, s.favicon, s.country, s.countrycode, s.tags, s.bitrate, s.votes,
        rp.played_at
      FROM recent_plays rp JOIN stations s ON s.id = rp.station_id
      WHERE ${owner}
      ORDER BY rp.station_id, rp.played_at DESC`;

    expect(q.text).toContain('WHERE rp.user_id = $1');
    expect(q.text).not.toContain('[object');
    expect(q.params).toEqual(['user-2']);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('favourites POST existing-item lookup orders parameters correctly', () => {
    const owner = sql`device_id = ${'device-9'}`;
    const q = sql`SELECT id FROM favourites WHERE ${owner} AND station_id = ${5}`;

    expect(q.text).toBe('SELECT id FROM favourites WHERE device_id = $1 AND station_id = $2');
    expect(q.params).toEqual(['device-9', 5]);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('playlists owned-playlist lookup binds an id before the owner fragment', () => {
    const owner = sql`owner_device_id = ${'device-3'}`;
    const q = sql`SELECT * FROM playlists WHERE id = ${7} AND ${owner} LIMIT 1`;

    expect(q.text).toBe('SELECT * FROM playlists WHERE id = $1 AND owner_device_id = $2 LIMIT 1');
    expect(q.params).toEqual([7, 'device-3']);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('flattens fragments nested more than one level deep', () => {
    const base = sql`owner_user_id = ${'u1'}`;
    const wrapped = sql`(${base})`;
    const q = sql`SELECT * FROM playlists WHERE ${wrapped} AND is_public = ${true}`;

    expect(q.text).toBe('SELECT * FROM playlists WHERE (owner_user_id = $1) AND is_public = $2');
    expect(q.params).toEqual(['u1', true]);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });
});

describe('sql(text, params) form keeps working without nested fragments', () => {
  it('parses existing placeholders and their parameters in order', () => {
    const q = sql('SELECT id FROM stations WHERE is_broken = false AND name = $1 AND votes > $2', [
      'BBC',
      100,
    ]);

    expect(q.text).toBe(
      'SELECT id FROM stations WHERE is_broken = false AND name = $1 AND votes > $2'
    );
    expect(q.params).toEqual(['BBC', 100]);
    expectScalarParams(q.params);
    expectPlaceholders(q.text, q.params);
  });

  it('accepts a query with no parameters', () => {
    const q = sql('SELECT COUNT(*)::int AS c FROM stations WHERE is_broken = false', []);
    expect(q.text).toBe('SELECT COUNT(*)::int AS c FROM stations WHERE is_broken = false');
    expect(q.params).toEqual([]);
    expectPlaceholders(q.text, q.params);
  });
});
