# Story transcripts (`story_texts`)

Each story page renders a crawlable `<details><summary>Read the transcript</summary>`
block from the public-domain text of the book. The text lives in the
`story_texts` table, which is filled separately from the audiobook import
(Project Gutenberg, Wikisource or machine transcripts).

## Table

```sql
CREATE TABLE IF NOT EXISTS story_texts (
  id SERIAL PRIMARY KEY,
  story_id INTEGER REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number INTEGER DEFAULT 0,   -- 0 = one whole-book text
  lang TEXT NOT NULL DEFAULT 'en',    -- short code, see below
  text TEXT NOT NULL,                 -- plain text; blank line = new <p>
  source TEXT,                        -- e.g. "Project Gutenberg #1234"
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (story_id, chapter_number, lang)
);
```

- One row per chapter, or `chapter_number = 0` for a single whole-book text.
- `(story_id, chapter_number, lang)` is unique, so imports upsert.
- `text` is plain text. Paragraphs are separated by a blank line (a single
  newline is also accepted). It is rendered as escaped React text inside real
  `<p>` elements, so HTML in the text is shown literally, not executed.
- `lang` must be one of: `en, de, fr, es, pt, it, nl, ru, ja, zh, el, pl, fi,
  sv, he, ca, da, tl, ar, hi, uk, cs, no, ko, hu`. Arabic (`ar`) and Hebrew
  (`he`) are rendered with `dir="rtl"`.
- If a story has no rows here, the transcript block is not rendered at all.

Add the table to an existing database by running the `story_texts` block from
`apps/web/db/schema.sql` (it is `IF NOT EXISTS`, so it does not touch existing
tables).

## Import

`POST /api/admin/import-story-texts` with the `CRON_SECRET` (Bearer token or
`?token=`):

```json
{
  "slug": "wise-woman-3480",
  "texts": [
    { "chapter_number": 1, "lang": "en", "text": "First paragraph.\n\nSecond paragraph.", "source": "Project Gutenberg #3480" }
  ]
}
```

Rows with an unknown `lang` or empty `text` are skipped and reported in
`skipped`. The response is `{ ok, storyId, saved, skipped }`.
