/**
 * Seed script: inserts a small amount of clearly-marked [DEMO] content so a
 * fresh install is not empty. Max 5 items per type, all prefixed [DEMO].
 *
 * Usage: node scripts/seed.mjs   (reads DATABASE_URL from the environment)
 */
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL must be set');
  process.exit(1);
}

const demoStations = [
  ['demo-station-1', 'demo-station-1', '[DEMO] Calm Classical', 'https://example.com/stream1', 'Australia', 'AU', 'classical', 'English'],
  ['demo-station-2', 'demo-station-2', '[DEMO] News Talk AU', 'https://example.com/stream2', 'Australia', 'AU', 'news,talk', 'English'],
  ['demo-station-3', 'demo-station-3', '[DEMO] Jazz Nights', 'https://example.com/stream3', 'France', 'FR', 'jazz', 'French'],
  ['demo-station-4', 'demo-station-4', '[DEMO] Ambient Sleep', 'https://example.com/stream4', 'Germany', 'DE', 'ambient', 'German'],
  ['demo-station-5', 'demo-station-5', '[DEMO] Top Hits BR', 'https://example.com/stream5', 'Brazil', 'BR', 'pop', 'Portuguese'],
];

const demoNotes = [
  ['[DEMO] A small kindness', 'Hold the door for a stranger today. Small acts add up.', 1],
  ['[DEMO] Breathe', 'Take three slow breaths before your next meeting.', 2],
];

async function main() {
  for (const [uuid, slug, name, url, country, cc, tags, lang] of demoStations) {
    await sql`
      INSERT INTO stations (stationuuid, slug, name, url_resolved, country, countrycode, tags, language, votes)
      VALUES (${uuid}, ${slug}, ${name}, ${url}, ${country}, ${cc}, ${tags}, ${lang}, 0)
      ON CONFLICT (stationuuid) DO NOTHING`;
  }

  for (const [title, body, order] of demoNotes) {
    const existing = await sql`SELECT id FROM kindness_notes WHERE title = ${title}`;
    if (!existing[0]) {
      await sql`INSERT INTO kindness_notes (title, body, published, sort_order) VALUES (${title}, ${body}, true, ${order})`;
    }
  }

  await sql`
    INSERT INTO countries (code, name, station_count) VALUES
      ('AU', 'Australia', 2), ('FR', 'France', 1), ('DE', 'Germany', 1), ('BR', 'Brazil', 1)
    ON CONFLICT (code) DO UPDATE SET station_count = EXCLUDED.station_count`;

  await sql`
    INSERT INTO genres (tag, station_count) VALUES
      ('classical', 1), ('news', 1), ('talk', 1), ('jazz', 1), ('ambient', 1), ('pop', 1)
    ON CONFLICT (tag) DO UPDATE SET station_count = EXCLUDED.station_count`;

  await sql`
    INSERT INTO languages (code, name, station_count) VALUES
      ('en', 'English', 2), ('fr', 'French', 1), ('de', 'German', 1), ('pt', 'Portuguese', 1)
    ON CONFLICT (code) DO UPDATE SET station_count = EXCLUDED.station_count`;

  console.log('Seed complete: 5 [DEMO] stations, 2 [DEMO] kindness notes, taxonomy updated.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});