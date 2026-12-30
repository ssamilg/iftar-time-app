# SPEC-002: Data resilience (error UI + Aladhan fallback)

- **Status:** proposed
- **Priority:** P0
- **Owner approval (1):** pending
- **Related audit:** 2026-12-14 (re-verified 2026-12-30)

## Problem

When the Diyanet/ezanvakti request fails (or returns nothing usable), `CountdownPage.fetchData` only `console.error`s. Loading ends, `prayerTimes` stays null, and `getAdhanTime` falls back to `new Date()` — so new users can see a **00 sn** countdown and a broken prayer list (audit: “İftara 00 sn / Yatsı dün”) with no retry.

## Scope

- [ ] Add an explicit **error state** on the countdown screen when times cannot be loaded (message in Turkish + Retry button)
- [ ] Do not render the fake “now” countdown while in error/empty state
- [ ] On Diyanet failure, fall back to **Aladhan** (`src/plugins/axios.js` already points at `https://api.aladhan.com/v1/`; store still has `fetchTimesByCity` / `fetchTimesByCityAndDate` for non-Turkey)
- [ ] Prefer showing fallback data with a subtle “yedek kaynak” note rather than failing hard when Aladhan succeeds
- [ ] Retry clears error and re-runs the primary → fallback chain
- [ ] Keep existing successful Diyanet + localStorage cache behavior

## Out of scope

- International cities product work
- Redesigning the loading animation
- Changing cache TTL policy beyond what retry needs

## Acceptance criteria

- [ ] With Diyanet blocked (DevTools offline for `emushaf.net` only), user sees error **or** Aladhan-backed times — never a silent 00-second iftar timer
- [ ] Retry works after restoring network
- [ ] Happy path (Diyanet OK) unchanged for a returning Ankara user
- [ ] Unit tests cover “empty prayer payload must not invent a completed countdown” / fallback selection helpers where extracted

## Test plan

- Automated: tests for pure fallback decision helpers; `npm run check`
- Manual Deploy Preview: throttle/block Diyanet host, confirm UI; allow Aladhan; click Retry

## UI notes / mockup

```
[!] Vakitler alınamadı
    Ağ bağlantınızı kontrol edin.
    [ Tekrar dene ]
```

If fallback data is shown, a small muted line: `Kaynak: yedek (Aladhan)`.

## Risks

- Aladhan method/timezone may differ slightly from Diyanet — label the fallback
- Store currently hard-codes `country === 'Turkey'` → Diyanet; wire fallback carefully without breaking cache keys
