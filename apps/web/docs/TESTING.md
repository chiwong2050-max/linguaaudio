# Testing

## Automated tests

Run with one command:

```bash
cd apps/web
yarn test
```

Covers: validation utilities (profanity, sanitisation, email, rate limits), pagination maths,
search word matching and sort fallbacks, sitemap XML generation, robots rules, indexability
thresholds, admin route protection logic, playlist limits, and feedback validation.

## Manual smoke tests (before launch)

Do these on a real phone, in order. Tick each one.

### Load and browse
- [ ] Home page loads in under 3 seconds on 4G
- [ ] Featured stations show real names and logos (or letter fallbacks)
- [ ] Tapping a country chip shows that country's stations with a real count
- [ ] Tapping a genre chip shows that genre's stations
- [ ] Search for "jazz" returns stations, stories and podcasts tabs with counts

### Playback
- [ ] Tap Play on a station — audio starts within 5 seconds
- [ ] Pause and resume work
- [ ] Stop clears the bottom player
- [ ] Volume slider works; mute toggles
- [ ] Sleep timer sets and pauses at the end
- [ ] If a stream fails, an error shows with a "Try another station" option

### Station page
- [ ] Logo, name, country flag, language, tags all show
- [ ] Website link opens in a new tab
- [ ] Favourite toggles and survives a page reload
- [ ] Add to playlist saves; the playlist appears in My library
- [ ] Share copies the link
- [ ] Report a problem sends and shows the green confirmation

### Stories and podcasts
- [ ] Story page lists chapters; tapping one plays it
- [ ] Next chapter auto-plays when one ends
- [ ] Closing and reopening resumes at the same position
- [ ] Speed control changes playback (0.75x–2x)
- [ ] LibriVox credit is visible with a working link
- [ ] Podcast page shows 20 episodes per page with page numbers
- [ ] Explicit podcasts do not appear anywhere

### Library and accounts
- [ ] Favourite a station without signing in — it appears in My library
- [ ] Sign in — device favourites merge into the account (no duplicates)
- [ ] "Signed in as <name>" shows in the Menu
- [ ] Download my data gives a JSON file
- [ ] Delete my account removes everything (test on a throwaway account)

### Playlists and sharing
- [ ] Create a playlist, rename it, reorder items, remove one
- [ ] Share makes a public link; opening it in a private window works
- [ ] Owner name shows only if the box is ticked
- [ ] Report button on the shared page works
- [ ] 51st item is refused; 21st playlist is refused

### Languages
- [ ] Switch to Spanish — menu and headings change
- [ ] Visit /es/radio — interface is Spanish
- [ ] Switch to Arabic — layout flips right-to-left
- [ ] Choice is remembered after a reload

### Accessibility
- [ ] Tab through the home page — focus ring is always visible
- [ ] Skip to content and Skip to player links work
- [ ] High contrast toggle makes text clearly stronger
- [ ] Larger text toggle makes everything bigger and is remembered
- [ ] Screen reader announces "Now playing" when audio starts

### Safety and moderation
- [ ] Searching a rude word shows "No matches" with suggestions — the rude text is never echoed
- [ ] Feedback form with the hidden field filled does nothing (spam trap)
- [ ] 6th feedback message in an hour is refused with a clear message
- [ ] Takedown request hides the station immediately
- [ ] Admin area is unreachable for a normal signed-in user

### SEO
- [ ] /robots.txt loads and points to /sitemap.xml
- [ ] /sitemap.xml lists the per-type sitemaps
- [ ] /health returns {"ok":true}
- [ ] View source on a country page — title, description and canonical are in the HTML
