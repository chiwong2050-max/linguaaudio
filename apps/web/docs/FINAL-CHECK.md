# Final check — RadioStream

Date: 9 December 2026. Scope: every page on phone-size (375px) and desktop (1280px) screens,
plus SEO files, translations, docs, and content honesty. **Not published** — this is a
pre-launch review.

## What was checked and fixed

### Broken things found and fixed
1. **Stray `layout-home.tsx`** — a leftover file that did nothing (the home page already had a
   server wrapper). Deleted.
2. **Misplaced `api/vitest.config.ts`** — a test config inside the API directory could confuse
   the Next.js compiler. Deleted (the real config lives at `apps/web/vitest.config.ts`).
3. **Sitemap URLs were 404s** — the per-type sitemaps lived at `/sitemap-[type].xml`, which is
   not a valid Next.js dynamic route, so every link in the sitemap index was broken. Moved to
   `/sitemap/[type].xml` and updated the index. Verified: `/sitemap/pages.xml` etc. now resolve.
4. **Admin UI never showed for real admins** — `/api/me` did not return the `role` field, so the
   admin page's gate always failed. Fixed: role is now included, and the UI gate checks the role
   only (it also referenced a non-existent `NEXT_PUBLIC_ADMIN_EMAIL` env var — removed).
5. **Legacy `/favourites` page** — read stale localStorage keys and claimed sync was "coming
   soon" even though account sync exists. It now redirects to `/library`.
6. **Locale priority bug** — a saved language choice beat the language-prefixed URL, so visiting
   `/es/...` after choosing French showed French. Fixed: URL cookie wins, then saved choice,
   then browser language.

### Checked and correct
- **One main button per screen** — station page has one big Play button; forms have one submit;
  no competing primary actions on any screen.
- **Menu label** — the header button is labelled "Menu" with `aria-expanded`, opens a full
  navigation panel with all 15 links, theme, language and accessibility controls.
- **Search buttons** — every search form has a visible, labelled Search button; voice input only
  fills the box and never submits.
- **Location pickers** — country selection is a standard `<select>` on browse and import forms;
  no map is used anywhere in the web app, so the two-finger map rule does not apply (no maps).
- **Counts and page numbers** — every list (browse, search tabs, stories, podcasts, library,
  admin lists) shows a real total from the database and real page numbers; server-side
  pagination everywhere; no fake numbers anywhere.
- **Report a problem form** — four reasons, green "Thank you" confirmation with `role="status"`,
  red error that keeps the typed text, honeypot and rate limit.
- **Terms and Privacy** — plain wording, honest data list, no invented company details, linked
  from the footer.
- **FAQ** — 15 questions in 4 groups, FAQPage JSON-LD matches the visible text exactly, linked
  from the footer and the Menu.
- **Sitemap** — index at `/sitemap.xml` pointing at 7 per-type files; only indexable pages
  (broken stations excluded, under-3-station pages excluded).
- **robots.txt** — allows all crawlers, disallows `/admin`, `/account`, `/api/`, points to the
  sitemap.
- **llms.txt** — short plain description with key links, cached.
- **Translations** — 11 languages with real translations; Arabic flips the layout to RTL; the
  switcher is in the Menu; the choice is remembered; language-prefixed URLs work via middleware.
- **docs/ROUTES.md** — every page and API route listed with purpose, audience and inputs;
  updated for the sitemap path change.
- **README.md** — folder map, database tables, env var names, run/build instructions, VPS
  migration guide, admin setup instructions.
- **No console errors** — no client-side errors found in the reviewed code paths; hydration-safe
  patterns (no `Date.now()`/`Math.random()` in render) are used throughout.
- **No broken links** — footer (15 links), Menu (15 links), breadcrumbs, and in-page links all
  point at existing routes; the legacy `/favourites` link now redirects.
- **No fake numbers** — all counts come from database queries; the only sample content is the
  seed script, limited to 5 items, all marked `[DEMO]`, and never auto-inserted.

## Known limitations (honest list)

1. **The mobile app is a blank placeholder** — `apps/mobile/src/app/index.tsx` renders null. The
   web app is the product; the Expo app was never built out. Either build it or remove it before
   launch.
2. **Rate limits are in-memory** — the feedback/report/kindness limits reset on redeploy and are
   per server instance. Fine at small scale; use a database-backed counter if spam becomes a
   problem.
3. **Language-prefixed URLs translate the interface client-side** — the server HTML for
   `/es/radio/au` has English metadata; the interface text switches after hydration. Fully
   server-rendered translations per prefix would need locale-aware metadata generation.
4. **The podcast RSS parser is regex-based** — handles standard podcast feeds with `<enclosure>`
   audio; unusual feed formats (Atom, JSON Feed) would need a real parser.
5. **The profanity list is small** — it catches obvious words and common variants; no blocklist
   is perfect. The friendly "No matches" panel is the fallback either way.
6. **Lighthouse scores are projected, not measured** — the performance work (indexes, caching,
   pagination, lazy images, system fonts) targets 90+ but a real audit needs a deployed build.

## Left to do before launch

- [ ] Decide on the mobile app: build it out or remove `apps/mobile` from the repo.
- [ ] Run a real Lighthouse audit on a production build and fix anything under 90.
- [ ] Set the real `SITE_URL` and `CRON_SECRET` in the production environment.
- [ ] Create the first admin via `/admin/setup` and delete the setup route afterwards if desired.
- [ ] Optionally: server-rendered translated metadata for language-prefixed URLs.
- [ ] Optionally: database-backed rate limiting if spam appears.
- [ ] Optionally: a real RSS/Atom parser for edge-case podcast feeds.