# Specs & shipping flow

This folder is the contract between the owner (boss) and coding agents.

## Flow

```
Brief
  → Spec (+ mockup screenshot or concrete UI notes for visual work)
    → APPROVAL 1 (owner merges/approves the spec)
      → Implementation (one task = one branch = one PR)
        → CI green (`npm run check`)
          → Independent review
            → Netlify Deploy Preview
              → APPROVAL 2 (owner checks preview)
                → Merge to master
                  → Auto production deploy (iftartime / iftar.app)
```

## Rules

- Specs live here as numbered Markdown files: `001-….md`, `002-….md`, …
- New specs start with `status: proposed`. After Approval 1, set `status: approved`. After ship, `status: done`.
- Use [`_template.md`](./_template.md) for every new spec.
- Implementation PRs must link their spec and fill [`.github/pull_request_template.md`](../../.github/pull_request_template.md).
- Do not mix “propose the plan” and “ship the feature” in the same PR unless the owner explicitly asks.
- Prefer the smallest PR that fully meets the acceptance criteria.

## Backlog (proposed)

See [`ROADMAP.md`](./ROADMAP.md) for order. Individual specs:

| Spec | Summary |
|------|---------|
| [001](./001-quick-wins.md) | HTML/a11y/cache/contrast quick wins |
| [002](./002-data-resilience.md) | API error + retry + Aladhan fallback (auto-fallback superseded by 002.1) |
| [002.1](./002.1-manual-fallback.md) | Manual Aladhan fallback only; Diyanet retries; offline gating |
| [003](./003-mobile-performance.md) | Mobile LCP / fonts / image weight |
| [004](./004-seo-city-pages.md) | Prerendered city pages + sitemap (approved 30 Dec 2026) |
| [005](./005-pwa.md) | PWA install + offline shell (manifest, SW, header download icon) |
