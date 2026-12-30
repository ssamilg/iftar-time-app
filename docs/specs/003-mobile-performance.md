# SPEC-003: Mobile performance (LCP, assets, fonts)

- **Status:** approved
- **Priority:** P1
- **Owner approval (1):** approved in chat on 2026-12-30
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

Audit mobile Lighthouse ~69 with LCP ~6.2s. Heavy assets and eager font loading dominate first paint.

## Scope

Re-measured sizes on disk (2026-12-30):

| Asset | Approx size | Notes |
|-------|-------------|-------|
| `src/assets/images/iftar_app_logo.png` | ~400 KB | home hero logo |
| `public/iftar-app-promo.png` | ~404 KB | OG / promo |
| `src/assets/images/istif_hat.svg` | ~188 KB | calligraphy (audit ~145 KB — still heavy) |
| Other theme SVGs | 180 KB–2.8 MB | e.g. `ottoman_tezhip_karo.svg` ~2.8 MB |
| `public/favicon.ico` | ~86 KB | oversized for a favicon |
| Google Fonts in `index.html` | **13** stylesheet links | all themes eagerly loaded |

Work:

- [x] Compress / replace logo and favicon with appropriately sized modern formats (keep visual quality)
- [x] Lazy-load or theme-gate large pattern SVGs so inactive themes do not cost LCP
- [x] Load **only the active theme’s font(s)** (default theme `islamic` → Aref Ruqaa); switch fonts on theme change
- [x] Re-check Lighthouse mobile on Deploy Preview; target Performance ≥ 90 **or** document the remaining gap with evidence

## Out of scope

- Full design redesign
- PWA caching strategy (SPEC-005) beyond not fighting this work
- Paying for a third-party image CDN unless approved separately

## Acceptance criteria

- [x] Cold load with default theme does not request unused theme font families
- [x] Home logo transfer size materially reduced (order-of-magnitude goal: well under 100 KB compressed)
- [x] Favicon is a normal small ICO/PNG (single-digit–low tens of KB)
- [x] LCP improved vs baseline on mobile emulation; numbers recorded in the implementation PR

## Test plan

- Automated: `npm run check` (build size smoke only)
- Manual: Lighthouse mobile on Deploy Preview; Network waterfall for fonts/images on first load and after switching theme

## UI notes / mockup

- Visual parity: logo and patterns should look the same at display size
- No layout change required

## Risks

- Dynamic font injection can flash; prefer `rel=preload` for the active font only
- Some “SVG” files embed huge PNGs — may need real SVG cleanup or raster alternatives
