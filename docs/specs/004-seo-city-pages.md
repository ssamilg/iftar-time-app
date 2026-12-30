# SPEC-004: SEO city pages (81 provinces)

- **Status:** proposed
- **Priority:** P0 (pre-Ramadan)
- **Owner approval (1):** pending
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

The app is a client-only SPA (`App.vue` → `HomePage`) with **no router** and **no prerender**. `/istanbul` 404s on Netlify today. There is **no `<h1>`** in the document. `public/sitemap.xml` lists only `/`.

## Scope

- [ ] One crawlable page per Turkish province in `src/data/cities.js` (81)
- [ ] Each page has unique `<title>`, meta description, and a visible `<h1>` (city + iftar/imsakiye intent)
- [ ] Page includes that city’s imsakiye / key times content suitable for SEO (static snapshot at build or hybrid — choose in implementation, document tradeoffs)
- [ ] URL scheme documented (recommendation: `/sehir/istanbul` or `/istanbul` with Turkish slug normalization); implement redirects if both are advertised
- [ ] Expand `sitemap.xml` (or generate at build) to include all city URLs
- [ ] Keep the existing interactive countdown app working for returning users

## Out of scope

- Full internationalization / non-TR cities
- Paid SEO tooling
- Blog content

## Acceptance criteria

- [ ] `curl -I` / browser: city URL returns **200** with city-specific title/h1 in HTML (not only after JS)
- [ ] Sitemap lists all 81 city URLs + home
- [ ] Deploy Preview: open `/` (app) and one city URL (e.g. İstanbul) both work
- [ ] No duplicate `h1` spam on the SPA shell

## Test plan

- Automated: build asserts 81 city HTML files or routes emitted; optional link check script in CI if cheap
- Manual: View-source on a city page; Google Rich Results / crawler simulation optional

## UI notes / mockup

- City landing can be a simple readable imsakiye table + CTA “Sayaç için aç” into the SPA
- Brand remains iftar.app; h1 like `İstanbul iftar vakti`

## Risks

- Prerender vs true SSR vs static JSON — pick the smallest maintainable path on Netlify
- SPA catch-all rewrite (`/* → /index.html`) must not swallow prerendered city files
- Prayer times go stale if fully static — state refresh strategy in the PR
