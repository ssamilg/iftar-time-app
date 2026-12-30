# AGENTS.md — iftar.app

Short orientation for coding agents. Prefer linked specs over inventing scope.

## What this is

- **Product:** [iftar.app](https://iftar.app) — Turkish-first iftar / imsak countdown + namaz vakitleri
- **Repo:** Vue 3 + Vite SPA, Pinia, Tailwind + DaisyUI, Sass
- **Deploy:** Netlify site `iftartime`, production branch `master` → https://iftar.app
- **Data:** Diyanet via `ezanvakti.emushaf.net` for Turkey; Aladhan client already wired as secondary/fallback candidate

## Quick start

```sh
npm install
npm audit            # REQUIRED before starting work; report findings in the PR
npm run dev          # http://localhost:5173
npm run check        # REQUIRED gate before opening/updating a PR
```

`npm run check` = lint + Prettier check + Vitest + production build.

Before coding: run `npm audit`. New dependencies an agent adds must not introduce known vulnerabilities. Pre-existing audit findings are reported in the PR — do not silently fix them outside the task’s scope.

## Folder map

| Path | Role |
|------|------|
| `src/views/` | Screens (`HomePage`, `CountdownPage`, `SettingsPage`) |
| `src/components/` | UI pieces (timer, prayer list, city picker, themes) |
| `src/stores/` | Pinia — selected city + prayer payloads |
| `src/services/` | Diyanet API + cache |
| `src/utils/` | Pure helpers (countdown / Diyanet formatting) — prefer tests here |
| `src/data/cities.js` | 81 Turkish provinces |
| `public/` | favicon, robots, sitemap, OG image |
| `docs/specs/` | Spec backlog + workflow (read before coding features) |

## Conventions observed in this codebase

- Vue 3 `<script setup>`, Options-free composition API
- Pinia for shared state; `localStorage` for city/theme/toggles
- Tailwind utility classes + scoped SCSS where needed
- Turkish UI copy in components (not i18n files yet)
- Single-return style preferred in new JS helpers
- No TypeScript today (`jsconfig` path alias `@/*` only)

## Hard boundaries

- Never commit or rewrite Netlify/production secrets or tokens
- No new paid third-party services without an approved spec
- No new analytics/tracking snippets without an approved spec
- Keep Turkish orthography correct (`İ` / `ı`, `ş`, `ğ`, …) — do not “ASCII-fix” UI strings
- Do **not** implement product specs in the same PR that only proposes them
- Keep deps minimal; prefer extracting pure utils over large refactors

## Product rules

- For Turkish cities, the app must **never** switch to the Aladhan fallback automatically. Diyanet is primary; if it fails after retries, show an error and let the user choose `Yedek kaynaktan vakitleri göster`. The user must always be informed when times are not from Diyanet (see [SPEC-002.1](docs/specs/002.1-manual-fallback.md)).
- **Style beats SEO.** SEO work must never change what users see. No SEO-driven visible UI (link lists, marketing copy in the chrome, layout shifts, FOUC from prerender). The countdown header shows **only the city name** (an `<h1>` is fine only if it looks and behaves pixel-identically to the previous city label). Prefer title/meta/canonical/sitemap for discoverability.

## Boss workflow (two human approvals)

1. **Brief → Spec** in `docs/specs/` (use `_template.md`; UI work needs mockup or concrete UI notes)
2. **APPROVAL 1:** owner merges/approves the **spec** PR (or marks the spec approved)
3. Implement: **one task = one branch = one PR**, linked to its spec
4. CI (`npm run check`) green + independent review
5. Netlify Deploy Preview exercised per PR template checklist
6. **APPROVAL 2:** owner looks at the preview and merges → auto deploy from `master`

Details: [`docs/specs/README.md`](docs/specs/README.md) · Roadmap: [`docs/specs/ROADMAP.md`](docs/specs/ROADMAP.md) · Owner guide: [`docs/HOW_TO_USE.md`](docs/HOW_TO_USE.md)
