-- Lingua Audio — full database schema
-- Recreates all tables and indexes. Run against an empty PostgreSQL 17 database.

-- ===== Auth (better-auth) =====
CREATE TABLE IF NOT EXISTS "user" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
  image TEXT,
  role TEXT DEFAULT 'user',
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "session" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  "expiresAt" TIMESTAMP NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "account" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "accessTokenExpiresAt" TIMESTAMP,
  "refreshTokenExpiresAt" TIMESTAMP,
  scope TEXT,
  "idToken" TEXT,
  password TEXT,
  issuer TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "verification" (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  "expiresAt" TIMESTAMP NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ===== Stations =====
CREATE TABLE IF NOT EXISTS stations (
  id SERIAL PRIMARY KEY,
  stationuuid TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  url_resolved TEXT,
  homepage TEXT,
  favicon TEXT,
  country TEXT,
  countrycode TEXT,
  state TEXT,
  language TEXT,
  tags TEXT,
  codec TEXT,
  bitrate INTEGER,
  votes INTEGER DEFAULT 0,
  clickcount INTEGER DEFAULT 0,
  lastcheckok INTEGER DEFAULT 1,
  is_featured BOOLEAN DEFAULT FALSE,
  is_broken BOOLEAN DEFAULT FALSE,
  fail_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_checked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS countries (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  continent TEXT,
  station_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS genres (
  tag TEXT PRIMARY KEY,
  station_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS languages (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  station_count INTEGER DEFAULT 0
);

-- ===== Stories (LibriVox) =====
CREATE TABLE IF NOT EXISTS stories (
  id SERIAL PRIMARY KEY,
  librovox_id TEXT UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  author TEXT,
  language TEXT DEFAULT 'English',
  description TEXT,
  image_url TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS story_chapters (
  id SERIAL PRIMARY KEY,
  story_id INTEGER REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number INTEGER,
  title TEXT,
  audio_url TEXT,
  duration_seconds INTEGER
);

-- Full public-domain text of a story, one row per chapter (or chapter_number 0
-- for a single whole-book text). Filled separately from Project Gutenberg,
-- Wikisource or machine transcripts. See docs/STORY-TEXTS.md.
CREATE TABLE IF NOT EXISTS story_texts (
  id SERIAL PRIMARY KEY,
  story_id INTEGER REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number INTEGER DEFAULT 0,
  lang TEXT NOT NULL DEFAULT 'en',
  text TEXT NOT NULL,
  source TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (story_id, chapter_number, lang)
);

-- ===== Podcasts =====
CREATE TABLE IF NOT EXISTS podcasts (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  publisher TEXT,
  artwork_url TEXT,
  feed_url TEXT,
  description TEXT,
  source_url TEXT,
  itunes_id TEXT,
  category TEXT,
  explicit BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS podcast_episodes (
  id SERIAL PRIMARY KEY,
  podcast_id INTEGER REFERENCES podcasts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  audio_url TEXT,
  published_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  description TEXT,
  guid TEXT
);

-- ===== Library =====
CREATE TABLE IF NOT EXISTS favourites (
  id SERIAL PRIMARY KEY,
  device_id TEXT,
  user_id TEXT,
  station_id INTEGER REFERENCES stations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recent_plays (
  id SERIAL PRIMARY KEY,
  device_id TEXT,
  user_id TEXT,
  station_id INTEGER REFERENCES stations(id) ON DELETE CASCADE,
  played_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playlists (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  share_code TEXT UNIQUE,
  owner_device_id TEXT,
  owner_user_id TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  show_owner_name BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playlist_items (
  id SERIAL PRIMARY KEY,
  playlist_id INTEGER REFERENCES playlists(id) ON DELETE CASCADE,
  station_id INTEGER REFERENCES stations(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0,
  added_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plays (
  id SERIAL PRIMARY KEY,
  station_id INTEGER REFERENCES stations(id) ON DELETE CASCADE,
  played_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===== Moderation and feedback =====
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  station_id INTEGER REFERENCES stations(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT,
  contact TEXT,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feedback (
  id SERIAL PRIMARY KEY,
  page TEXT,
  message TEXT NOT NULL,
  contact TEXT,
  type TEXT DEFAULT 'suggestion',
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kindness_notes (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kindness_suggestions (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  idea TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS import_runs (
  id SERIAL PRIMARY KEY,
  source TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  added INTEGER DEFAULT 0,
  updated INTEGER DEFAULT 0,
  failed INTEGER DEFAULT 0,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===== Indexes =====
CREATE INDEX IF NOT EXISTS idx_session_user_id ON "session"("userId");
CREATE INDEX IF NOT EXISTS idx_session_token ON "session"(token);
CREATE INDEX IF NOT EXISTS idx_account_user_id ON "account"("userId");
CREATE INDEX IF NOT EXISTS idx_account_provider ON "account"("providerId", "accountId");
CREATE INDEX IF NOT EXISTS idx_stations_country ON stations (countrycode);
CREATE INDEX IF NOT EXISTS idx_stations_language ON stations (language);
CREATE INDEX IF NOT EXISTS idx_stations_votes ON stations (votes DESC);
CREATE INDEX IF NOT EXISTS idx_stations_country_broken ON stations (countrycode, is_broken, votes DESC);
CREATE INDEX IF NOT EXISTS idx_stations_language_broken ON stations (language, is_broken, votes DESC);
CREATE INDEX IF NOT EXISTS idx_stations_checked ON stations (last_checked_at ASC NULLS FIRST);
CREATE INDEX IF NOT EXISTS idx_stations_featured ON stations (is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_stories_lang_title ON stories (language, LOWER(title));
CREATE INDEX IF NOT EXISTS idx_stories_created ON stories (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_podcasts_cat ON podcasts (category) WHERE explicit = FALSE;
CREATE INDEX IF NOT EXISTS idx_podcasts_created ON podcasts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_podcast_episodes_podcast ON podcast_episodes (podcast_id, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_story_chapters_story ON story_chapters (story_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_story_texts_story ON story_texts (story_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_favourites_device ON favourites (device_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_favourites_user ON favourites (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recent_plays_device ON recent_plays (device_id, played_at DESC);
CREATE INDEX IF NOT EXISTS idx_recent_plays_user ON recent_plays (user_id, played_at DESC);
CREATE INDEX IF NOT EXISTS idx_playlists_owner ON playlists (owner_device_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_playlists_owner_user ON playlists (owner_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_playlists_share ON playlists (share_code) WHERE is_public = TRUE;
CREATE INDEX IF NOT EXISTS idx_playlist_items_pl ON playlist_items (playlist_id, position);
CREATE INDEX IF NOT EXISTS idx_plays_station_time ON plays (station_id, played_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback (status, created_at DESC);