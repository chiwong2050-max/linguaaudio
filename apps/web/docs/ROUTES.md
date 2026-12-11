# Routes

## Page routes

| Route | Purpose | Who | Inputs |
|---|---|---|---|
| `/` | Home: featured stations, browse by country/genre/language, stations in your language | Public | — |
| `/browse` | Station browser with filters (q, country, genre, language, sort, page) | Public | query: q, country, genre, language, sort, page |
| `/browse-hub` | Browse hub listing all main sections | Public | — |
| `/radio` | Radio index by country/continent | Public | — |
| `/radio/[country]` | Stations in one country (server-rendered intro from real data) | Public | path: country code (e.g. `au`) |
| `/genre` | Genre index | Public | — |
| `/genre/[genre]` | Stations for one genre | Public | path: genre tag |
| `/language` | Language index with station counts | Public | — |
| `/language/[language]` | Stations in one language | Public | path: language name slug |
| `/station/[slug]` | Station detail: play, favourite, playlist, share, report, similar, more-from-country | Public | path: station slug |
| `/stories` | Story library: language filter, search, sort, pagination | Public | query: q, language, sort, page |
| `/stories/[slug]` | Story player: chapters, auto-advance, resume, speed | Public | path: story slug |
| `/podcasts` | Podcast library: category filter, search, pagination | Public | query: q, category, page |
| `/podcasts/[slug]` | Podcast show: episodes (20/page), play, resume, speed, source link | Public | path: podcast slug |
| `/search` | Unified search across stations/stories/podcasts with tabs and counts | Public | query: q, sort, page |
| `/kindness` | Kindness corner: daily idea, notes, calm listening, suggest form | Public | — |
| `/library` | My library: Favourites / Recent / Playlists tabs with counts and pages | Public (device) / signed-in | — |
| `/playlists/[id]` | Manage one playlist: rename, reorder, remove, share settings | Owner (device or account) | path: playlist id |
| `/shared/[code]` | Public read-only shared playlist with Play all and Report | Public | path: share code |
| `/account` | Account settings: download data, delete account | Signed-in | — |
| `/account/signin` | Sign in (email or Google) | Public | form |
| `/account/signup` | Create account | Public | form |
| `/account/logout` | Sign out | Signed-in | — |
| `/admin` | Admin area (role=admin only, noindex) | Admin | — |
| `/faq` | FAQ with FAQPage JSON-LD | Public | — |
| `/about` | About the app | Public | — |
| `/terms` | Terms of Use | Public | — |
| `/privacy` | Privacy Policy | Public | — |
| `/contact` | Contact form (general, suggestion, removal request) | Public | form |
| `/accessibility` | Accessibility statement in plain words | Public | — |
| `/credits` | Data sources and credits (editable in admin) | Public | — |
| `/favourites` | Legacy favourites page (redirects to /library) | Public | — |
| `/robots.txt` | robots rules (allows crawlers, blocks admin/account/api) | Public | — |
| `/sitemap.xml` | Sitemap index | Public | — |
| `/sitemap/[type].xml` | Per-type sitemaps (pages, stations, countries, genres, languages, stories, podcasts) | Public | path: type |
| `/llms.txt` | Plain description for AI systems | Public | — |
| `/health` | Health check: `{ ok: true, version }` | Public | — |

## API routes

| Route | Methods | Purpose | Who | Inputs |
|---|---|---|---|---|
| `/api/stations` | GET | List/filter stations with facets | Public | query: q, country, genre, language, sort, page |
| `/api/stations/[slug]` | GET | Station detail + similar + more-from-country | Public | path: slug |
| `/api/stations/[slug]/similar` | GET | Similar stations by shared tags/country | Public | path: slug |
| `/api/featured` | GET | Featured stations (admin-picked) | Public | — |
| `/api/taxonomy` | GET | Countries (grouped by continent), genres, languages | Public | query: type, q |
| `/api/countries/[code]` | GET | One country with its stations | Public | path: code |
| `/api/search` | GET | Unified search with typo tolerance; rude text → blocked flag | Public | query: type, q, sort, page, countOnly |
| `/api/stories` | GET | Story library with filters/sort/pagination | Public | query: q, language, sort, page |
| `/api/stories/[slug]` | GET | Story detail + chapters | Public | path: slug |
| `/api/podcasts` | GET | Podcast library with category filter/pagination | Public | query: q, category, page |
| `/api/podcasts/[slug]` | GET | Podcast detail + episodes | Public | path: slug |
| `/api/favourites` | GET, POST | List or toggle favourites (device or user) | Public (device) / signed-in | body: stationId |
| `/api/recent-plays` | GET, POST | List or record recently played | Public (device) / signed-in | body: stationId |
| `/api/playlists` | GET, POST, PATCH, DELETE | CRUD playlists with limits (50 items, 20 playlists) | Public (device) / signed-in | query/body: id, name, stationId, order, removeItemId, addStationId, isPublic, showOwnerName |
| `/api/playlists/[code]` | GET | Playlist by share code (legacy) | Public | path: code |
| `/api/playlists/shared/[code]` | GET | Public read-only shared playlist | Public | path: code |
| `/api/playlists/shared/[code]/report` | POST | Report a shared playlist | Public | body: message |
| `/api/plays` | POST | Record a play (global count) | Public | body: stationId |
| `/api/me` | GET | Current identity: user or device, with library counts; merges device data on first sign-in | Public | — |
| `/api/account` | GET, DELETE | Download my data (JSON) / delete account and data | Signed-in | — |
| `/api/feedback` | POST | Save feedback (honeypot, rate limit, validation) | Public | body: type, message, contact, page, website |
| `/api/reports` | POST | Save a station report (not-playing raises check priority; takedown hides station) | Public | body: stationId, type, message |
| `/api/kindness` | GET, POST | Published notes + today's idea / suggest an idea | Public | body: idea |
| `/api/takedown` | POST | Takedown: hides station immediately | Public | body: stationId, message |
| `/api/audio-proxy/[id]` | GET | Streams station audio through the server (skips broken) | Public | path: station id |
| `/api/auth/[...all]` | * | better-auth handler (sign in/up/out, sessions) | Public | — |
| `/api/auth/token` | GET | JWT for mobile WebView | Signed-in | — |
| `/api/admin` | GET, POST | Admin stats / admin actions (all audited) | Admin | body: action + ids |
| `/api/admin/data` | GET | Admin lists (broken, reports, feedback, suggestions, audit) + CSV export | Admin | query: export=reports\|feedback |
| `/api/admin/kindness` | GET, POST, DELETE | Kindness notes editor | Admin | body: id, title, body, published, sortOrder |
| `/api/admin/import-stations` | POST | Import stations from Radio Browser | Admin | body: countrycode, limit |
| `/api/admin/import-stories` | POST | Import stories from LibriVox (family-friendly filter) | Admin | body: language, genre, limit |
| `/api/admin/import-podcasts` | POST | Import podcasts from RSS feed or iTunes Search | Admin | body: feedUrl or term |
| `/api/admin/import-runs` | GET | Recent import run results | Admin | — |
| `/api/admin/cron-import` | POST | Protected cron: refresh stations | Cron (Bearer CRON_SECRET) | — |
| `/api/admin/cron-podcasts` | POST | Protected cron: refresh podcast feeds | Cron (Bearer CRON_SECRET) | — |
| `/api/admin/cron-health` | POST | Protected cron: sample stream health (1 req/host/min) | Cron (Bearer CRON_SECRET) | — |

## Notes

- All admin routes check `user.role = 'admin'` server-side and write to the audit log.
- Cron routes require `Authorization: Bearer $CRON_SECRET`.
- Rate limits: feedback 5/hour, reports 10/hour, kindness suggestions 3/hour per device.
- Search never echoes rude text; it returns a `blocked` flag and the UI shows suggestions.