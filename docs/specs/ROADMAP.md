# Roadmap (toward Ramadan 2027)

Ramadan 2027 is expected to start around **8 February 2027**. Prioritize reliability and discoverability before visual polish.

| Order | Spec | Why this order |
|------:|------|----------------|
| 1 | [001 Quick wins](./001-quick-wins.md) | Cheap correctness/a11y/cache fixes; low risk |
| 2 | [002](./002-data-resilience.md) / [002.1 Manual fallback](./002.1-manual-fallback.md) | Broken first-load kills trust; 002.1: never auto-Aladhan for TR cities |
| 3 | [004 SEO city pages](./004-seo-city-pages.md) | Needs crawl time before Ramadan search traffic |
| 4 | [003 Mobile performance](./003-mobile-performance.md) | LCP hurts mobile share; depends partly on asset work also useful for SEO |
| 5 | [005 PWA](./005-pwa.md) | Install affordance + offline open; after core UX is solid |

Do not start a later spec in the same PR as an earlier one unless the owner reorders Approval 1.
