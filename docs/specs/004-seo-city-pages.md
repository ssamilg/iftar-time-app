# SPEC-004: SEO city pages (81 provinces)

- **Status:** approved
- **Priority:** P0 (pre-Ramadan)
- **Owner approval (1):** approved in chat on 30 Dec 2026 (visual constraints tightened same day: **style beats SEO**)
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

The app is a client-only SPA (`App.vue` → `HomePage`) with **no router** and **no prerender**. `/istanbul` 404s on Netlify today. There is **no `<h1>`** in the document. `public/sitemap.xml` lists only `/`.

## Scope

- [x] One crawlable page per Turkish province in `src/data/cities.js` (81)
- [x] Short URL form: `iftar.app/{slug}` (e.g. `/istanbul`) with Turkish slug normalization
- [x] Each page has unique `<title>`, meta description, canonical URL, and one `<h1>` in served HTML (city name only — matches the visible countdown header)
- [x] Opening a city URL shows that city’s countdown **directly in one step** — same main flow and look; no separate landing page, no new visible imsakiye table, no redesign
- [x] City-specific title / meta / h1 must be present in the **served HTML without JavaScript** (prerender h1 is `display:none` so it does not flash before mount)
- [x] Expand `sitemap.xml` (generated at build) to include home + all 81 city URLs
- [x] Discovery via sitemap only — **no** visible/hidden/collapsed city link list in the UI
- [x] `/` and returning users’ saved city behave as today; switching city on a city page keeps the URL consistent; unknown paths still 404

## Out of scope

- Full internationalization / non-TR cities
- Paid SEO tooling
- Blog content
- Embedding live prayer times into static HTML at build time (see Risks / approach below)
- Auto Aladhan fallback (product rule: never for TR cities)
- Any SEO-driven visible UI change (product rule: style beats SEO)

## Acceptance criteria

- [x] `curl` / View-source: city URL returns **200** with city-specific title / meta / canonical / h1 in HTML (not only after JS); slashless URL (no 301 to trailing slash)
- [x] Sitemap lists all 81 city URLs + home
- [x] Deploy Preview: open `/` (app) and city URLs (e.g. İstanbul, Ankara) both work; city URL opens countdown in one step
- [x] Visible UI on home / countdown / settings matches production (pixel parity); countdown header shows **only the city name**
- [x] No city link directory, no extra scroll vs master, no prerender FOUC
- [x] Switching city while on a city URL updates the path to that city’s slug
- [x] Unknown paths still 404 (no SPA catch-all that swallows them)
- [x] Build does not call Diyanet / Aladhan; a Diyanet outage must not break or empty the city pages

## Test plan

- Automated: build asserts 81 city HTML files emitted and sitemap has home + 81 city locs; unit tests for slug helpers
- Manual: View-source on a city page; Deploy Preview paths for `/`, `/istanbul`, `/ankara`; change city in settings on a city URL and confirm path updates; pixel-compare home/countdown/settings vs production

## UI notes / mockup

- **No separate city landing.** City URL boots the existing countdown UI for that city.
- Brand remains iftar.app. Visible countdown header = city name only (same as master). Document title/meta carry “iftar vakti” intent.
- **Style beats SEO:** do not add visible city directories, marketing chrome, or layout that differs from master.

## Approved approach (30 Dec 2026)

1. **Prerender at build:** after `vite build`, emit `dist/{slug}.html` for each province (so Netlify serves `/istanbul` as **200** with no trailing-slash redirect) by cloning the built shell and injecting city-specific title, description, canonical, Open Graph / Twitter tags, and a static `<h1 style="display:none">` (city name) inside `#app` for non-JS crawlers / view-source. Canonical, sitemap, and `pushState` use the no-slash form. Vue replaces `#app` on mount; the live UI uses a single pixel-identical `<h1>` for the city name.
2. **No static prayer times in HTML.** Times stay client-fetched from Diyanet (same as today). Build never depends on Diyanet/Aladhan.
3. **Path sync without vue-router:** parse `location.pathname` on boot; city slug → select city + show countdown. On city pages, city changes update the URL via `history.pushState`. `/` keeps today’s saved-city behavior.
4. **Netlify:** no `/* → /index.html` catch-all. Real city files are served; unknown paths 404.
5. **Discovery:** sitemap only — no in-page city link list.

## Risks

- SPA catch-all rewrite must not be added — it would swallow 404s and prerendered city files
- Prayer times are not in static HTML; SEO relies on unique title/meta/h1 + sitemap + interactive countdown
- Parallel SPEC-003 (logo / favicon / fonts / lazy theme assets): keep edits to those areas minimal
