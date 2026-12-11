# Lingua Audio (RadioStream)

Free, family-friendly web app for listening to live radio stations from around the world,
public-domain audiobook stories (LibriVox) and podcasts from public RSS feeds.

- 11 interface languages (English, Spanish, French, German, Portuguese, Italian, Chinese
  Simplified, Japanese, Korean, Arabic RTL, Hindi)
- Works without an account (device-based favourites, recents, playlists); syncs when signed in
- SEO: server-rendered metadata, sitemaps, JSON-LD, hreflang
- Accessibility: WCAG 2.1 AA targets, keyboard support, high contrast, larger text, reduced motion

## Folder map

```
apps/web/                 The web app (Next.js 16 App Router, React 19, TypeScript, Tailwind v4)
  src/app/                Pages (App Router) and API routes (src/app/api/...)
  src/components/         Shared UI (player, cards, header, breadcrumbs, contexts)
  src/lib/                Config (site.ts), i18n translations, auth
  src/utils/              Client helpers (device id, uploads)
  docs/                   ROUTES.md, TESTING.md
  db/schema.sql           Full database schema (tables + indexes)
  scripts/seed.mjs        Seed script (demo data, marked [DEMO])
apps/mobile/              Expo mobile app (optional companion)
db/schema.sql             Same schema, top-level copy for convenience
.env.example              Environment variable names with placeholder values
```

## Database tables

| Table | Fields (abridged) |
|---|---|
| `user` | id, name, email, emailVerified, image, role, createdAt, updatedAt |
| `session` | id, userId, token, expiresAt, ipAddress, userAgent |
| `account` | id, userId, accountId, providerId, accessToken, refreshToken, password (hash) |
| `verification` | id, identifier, value, expiresAt |
| `stations` | id, stationuuid, slug, name, url_resolved, homepage, favicon, country, countrycode, state, language, tags, codec, bitrate, votes, clickcount, lastcheckok, is_featured, is_broken, fail_count, last_checked_at |
| `countries` | code, name, continent, station_count |
| `genres` | tag, station_count |
| `languages` | code, name, station_count |
| `stories` | id, librovox_id, slug, title, author, language, description, image_url, source_url |
| `story_chapters` | id, story_id, chapter_number, title, audio_url, duration_seconds |
| `podcasts` | id, slug, title, publisher, artwork_url, feed_url, description, source_url, itunes_id, category, explicit |
| `podcast_episodes` | id, podcast_id, title, audio_url, published_at, duration_seconds, guid |
| `favourites` | id, device_id, user_id, station_id, created_at |
| `recent_plays` | id, device_id, user_id, station_id, played_at |
| `playlists` | id, name, share_code, owner_device_id, owner_user_id, is_public, show_owner_name |
| `playlist_items` | id, playlist_id, station_id, position, added_at |
| `plays` | id, station_id, played_at |
| `reports` | id, station_id, type, message, contact, status, created_at |
| `feedback` | id, page, message, contact, type, status, created_at |
| `kindness_notes` | id, title, body, published, sort_order |
| `kindness_suggestions` | id, idea, created_at |
| `import_runs` | id, source, started_at, finished_at, added, updated, failed, notes |
| `site_settings` | key, value, updated_at |
| `audit_log` | id, action, detail, created_at |

## Environment variables

Copy `.env.example` to `.env` and fill in real values. Names only here — never commit real values.

| Name | What it is for |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon or plain postgres://) |
| `SITE_URL` | Canonical base URL, e.g. `https://linguaaudio.com` — used for sitemaps, canonicals, JSON-LD |
| `BETTER_AUTH_SECRET` | Secret for signing auth sessions |
| `BETTER_AUTH_URL` | Base URL for auth (usually same as SITE_URL) |
| `AUTH_SECRET` / `AUTH_URL` | Aliases used by the auth layer |
| `CRON_SECRET` | Bearer token required by the cron endpoints (import, podcasts, health) |
| `ADMIN_SETUP_SECRET` | One-time secret for the first-admin setup page |
| `NEXT_PUBLIC_CREATE_BASE_URL` | Integration gateway base URL (Anything-hosted; not needed self-hosted) |
| `ANYTHING_PROJECT_TOKEN` | Integration gateway token (Anything-hosted; not needed self-hosted) |

## Run locally

```bash
# 1. Postgres (any 17-compatible instance) and load the schema
psql "$DATABASE_URL" -f db/schema.sql

# 2. Install and run
cd apps/web
yarn install
cp ../../.env.example ../../.env   # fill in values
yarn dev                            # http://localhost:4000
```

## Build

```bash
cd apps/web
yarn build
yarn start        # serves on port 3000 by default
```

## Tests

```bash
cd apps/web
yarn test         # vitest: API logic, pagination, validation, sitemaps, robots
```

## Moving to our own server

Step-by-step for a plain Linux VPS (Ubuntu 22.04+) with Node 20 and PostgreSQL 17.

### 1. Install system packages

```bash
sudo apt update && sudo apt install -y nodejs npm postgresql nginx
```

### 2. Create the database

```bash
sudo -u postgres psql
CREATE DATABASE linguaaudio;
CREATE USER lingua WITH ENCRYPTED PASSWORD 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON DATABASE linguaaudio TO lingua;
\q
psql -U lingua -d linguaaudio -f db/schema.sql
```

### 3. Import existing data (if migrating from Anything)

```bash
# On the Anything side, export via the admin Download-my-data or pg_dump if available.
# Then on the VPS:
psql -U lingua -d linguaaudio -f dump.sql
```

### 4. Configure and build the app

```bash
git clone <your-repo> /opt/linguaaudio
cd /opt/linguaaudio/apps/web
cp ../../.env.example ../../.env
nano ../../.env          # set DATABASE_URL, SITE_URL, BETTER_AUTH_SECRET, CRON_SECRET
yarn install
yarn build
```

### 5. Run it (systemd)

```ini
# /etc/systemd/system/linguaaudio.service
[Unit]
Description=Lingua Audio
After=network.target postgresql.service

[Service]
WorkingDirectory=/opt/linguaaudio/apps/web
ExecStart=/usr/bin/yarn start
Environment=NODE_ENV=production
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now linguaaudio
```

### 6. Nginx reverse proxy

```nginx
server {
  listen 80;
  server_name linguaaudio.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

Add HTTPS with `certbot --nginx`.

### 7. Cron jobs

```bash
crontab -e
# Refresh podcast feeds hourly
0 * * * * curl -s -X POST https://linguaaudio.com/api/admin/cron-podcasts -H "Authorization: Bearer $CRON_SECRET"
# Stream health check every 15 minutes
*/15 * * * * curl -s -X POST https://linguaaudio.com/api/admin/cron-health -H "Authorization: Bearer $CRON_SECRET"
```

### Anything-only features and what to replace them with

| Anything-only | Replace with |
|---|---|
| Neon serverless Postgres (`@neondatabase/serverless`) | Standard `postgres` (pg) driver — swap the import in `src/app/api/utils/sql.ts` |
| Uploadcare uploads (`utils/useUpload`) | Local disk or S3 — implement the same interface in `src/app/api/utils/upload.ts` |
| Integration gateway (`NEXT_PUBLIC_CREATE_BASE_URL`) | Not needed — the app calls external APIs (LibriVox, iTunes, Radio Browser) directly |
| Platform auth env (`BETTER_AUTH_SECRET` auto-set) | Set your own secret in `.env` |

## Making yourself admin

The first account becomes admin through a one-time setup:

1. Sign up normally at `/account/signup`.
2. Visit `/admin/setup` while signed in and enter `ADMIN_SETUP_SECRET`.
3. Your account gets `role = 'admin'`.

To change the admin later, run SQL on the server:

```sql
UPDATE "user" SET role = 'user' WHERE email = 'old@example.com';
UPDATE "user" SET role = 'admin' WHERE email = 'new@example.com';
```

## SITE_URL

`SITE_URL` is the single canonical base URL. It is used for canonical tags, sitemaps, JSON-LD,
hreflang alternates and the robots.txt sitemap pointer. Change it in `.env` when self-hosting —
no code changes needed.