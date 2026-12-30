# SPEC-004: SEO city pages (81 provinces)

- **Status:** approved
- **Priority:** P0 (pre-Ramadan)
- **Owner approval (1):** approved in chat on 30 Dec 2026
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

The app is a client-only SPA (`App.vue` → `HomePage`) with **no router** and **no prerender**. `/istanbul` 404s on Netlify today. There is **no `<h1>`** in the document. `public/sitemap.xml` lists only `/`.

## Scope

- [x] One crawlable page per Turkish province in `src/data/cities.js` (81)
- [x] Short URL form: `iftar.app/{slug}` (e.g. `/istanbul`) with Turkish slug normalization
- [x] Each page has unique `<title>`, meta description, canonical URL, and one visible `<h1>` (e.g. `İstanbul iftar vakti`)
- [x] Opening a city URL shows that city’s countdown **directly in one step** — same main flow and look; no separate landing page, no new visible imsakiye table, no redesign
- [x] City-specific title / meta / h1 must be present in the **served HTML without JavaScript**
- [x] Expand `sitemap.xml` (generated at build) to include home + all 81 city URLs
- [x] Crawlable internal links to city pages without disturbing the main countdown flow
- [x] `/` and returning users’ saved city behave as today; switching city on a city page keeps the URL consistent; unknown paths still 404

## Out of scope

- Full internationalization / non-TR cities
- Paid SEO tooling
- Blog content
- Embedding live prayer times into static HTML at build time (see Risks / approach below)
- Auto Aladhan fallback (product rule: never for TR cities)

## Acceptance criteria

- [x] `curl` / View-source: city URL returns **200** with city-specific title / meta / canonical / h1 in HTML (not only after JS)
- [x] Sitemap lists all 81 city URLs + home
- [ ] Deploy Preview: open `/` (app) and city URLs (e.g. İstanbul, Ankara) both work; city URL opens countdown in one step
- [x] No duplicate `h1` spam on the SPA shell
- [x] Switching city while on a city URL updates the path to that city’s slug
- [x] Unknown paths still 404 (no SPA catch-all that swallows them)
- [x] Build does not call Diyanet / Aladhan; a Diyanet outage must not break or empty the city pages

## Test plan

- Automated: build asserts 81 city HTML files emitted and sitemap has home + 81 city locs; unit tests for slug helpers
- Manual: View-source on a city page; Deploy Preview paths for `/`, `/istanbul`, `/ankara`; change city in settings on a city URL and confirm path updates

## UI notes / mockup

- **No separate city landing.** City URL boots the existing countdown UI for that city.
- Brand remains iftar.app; h1 like `İstanbul iftar vakti`, fitted into the existing city header (not a new marketing block).
- Crawlable city links live below the fold / outside the countdown composition so the main flow stays undisturbed.

## Approved approach (30 Dec 2026)

1. **Prerender at build:** after `vite build`, emit `dist/{slug}.html` for each province (so Netlify serves `/istanbul` as **200** with no trailing-slash redirect) by cloning the built shell and injecting city-specific title, description, canonical, Open Graph / Twitter tags, and a static `<h1>` inside `#app` for non-JS crawlers. Canonical, sitemap, nav links, and `pushState` all use the no-slash form. Vue replaces `#app` on mount; the live UI keeps a single `<h1>`.
2. **No static prayer times in HTML.** Times stay client-fetched from Diyanet (same as today). Embedding Diyanet snapshots at build would need a scheduled rebuild or secret to stay fresh; until that exists, static times would go stale silently or risk cloaking — so they are omitted. Build never depends on Diyanet/Aladhan.
3. **Path sync without vue-router:** parse `location.pathname` on boot; city slug → select city + show countdown. On city pages, city changes update the URL via `history.pushState`. `/` keeps today’s saved-city behavior.
4. **Netlify:** no `/* → /index.html` catch-all. Real city files are served; unknown paths 404.

## Risks

- SPA catch-all rewrite must not be added — it would swallow 404s and prerendered city files
- Prayer times are not in static HTML; SEO relies on unique title/meta/h1 + crawlable links + interactive countdown. Owner can later add a scheduled Netlify build (or build-time Diyanet fetch with failure-tolerant cache) if static times are desired
- Parallel SPEC-003 (logo / favicon / fonts / lazy theme assets): keep edits to those areas minimal
