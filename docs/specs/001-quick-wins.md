# SPEC-001: Quick wins (HTML, a11y, cache, contrast)

- **Status:** done
- **Priority:** P0
- **Owner approval (1):** approved in chat on 30 Dec 2026
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

Small correctness issues ship in production: leftover analytics loader, English `lang`, stale year in SEO text, duplicate viewport, icon buttons without names, and ASCII “Imsak”.

## Scope

Verified still true on `master` (2026-12-30):

- [x] Remove the leftover second Google Analytics script that loads `gtag/js?id=G-XXXXXXXX` in `index.html` (keep the real `G-4G4HSLT21Y` config unless a later analytics spec says otherwise)
- [x] Set `<html lang="tr">` (currently `lang="en"`)
- [x] Refresh stale `2025` mentions in meta keywords / structured data toward current / upcoming Ramadan year copy
- [x] Remove duplicate `<meta name="viewport">` (present twice in `index.html`)
- [x] Add Netlify headers so hashed `/assets/*` get `Cache-Control: public, max-age=31536000, immutable` (no `public/_headers` today)
- [x] Add `aria-label` (or visible text) on icon-only buttons (calendar / settings on countdown header; chevron affordance if it remains clickable-only)
- [x] Fix UI spelling `Imsak` → `İmsak` in `CountdownPage.vue` `timesTRTranslation.Fajr` (drawer already uses `İmsak`)

## Dropped by owner (30 Dec 2026)

- [ ] ~~Improve contrast of **past** prayer rows (`.prayer-time-past` uses `opacity-40`)~~ — **dropped**: faded past rows are intentional; do not change for WCAG contrast

## Out of scope

- Font loading / image compression (see SPEC-003)
- API error UX (see SPEC-002)
- City SEO routes (see SPEC-004)
- Changing the real GA measurement ID beyond deleting the placeholder loader
- Past prayer-row opacity / color / font-size contrast changes (owner design choice)

## Acceptance criteria

- [x] View-source / network: no request to `G-XXXXXXXX`
- [x] Document language is Turkish (`lang="tr"`)
- [x] Only one viewport meta tag
- [x] Meta copy no longer advertises only `2025` as the active year
- [x] Deploy Preview response headers for `/assets/*.js` (or css) include long-cache immutable
- [x] Screen reader / accessibility tree shows names for previously unlabeled icon buttons
- [x] Prayer list shows **İmsak**, not `Imsak`
- [ ] ~~Past prayer labels/times contrast ≥ 4.5:1~~ — **dropped by owner**

## Test plan

- Automated: keep `npm run check` green; add a small unit/string assertion if a shared TR labels map is introduced
- Manual on Deploy Preview: home → countdown → prayer list spelling; inspect Network for GA placeholder

## UI notes / mockup

- No layout redesign — copy/a11y/cache only
- Preserve Turkish characters exactly
- Past prayer rows stay faded (`opacity-40`) by design

## Risks

- Aggressive cache headers must target **hashed** Vite assets only, not `index.html`
