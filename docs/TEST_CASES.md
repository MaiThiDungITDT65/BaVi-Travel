# Acceptance checklist

## Foundation (Executed in Chrome / CLI)
Install, lockfile, lint, typecheck, unit test (5/5 in `tests/storage.test.ts` and `tests/assets.test.ts`), build, preview under `/BaVi-Travel/`, five routes, 404, mobile nav, no horizontal overflow across `320/375/390/768/1024/1440/1920px`, keyboard focus & skip-link, reduced motion, video fallback, reload/hash routes, no console errors. Still unverified: WebKit and real macOS/iOS Safari; Playwright E2E suite not yet installed.

## Module QA (Pending — do not mark PASS until implemented and executed)
- **Journey & Explore (A):** Itinerary constraints, exact scores, unknown budget, route estimate labels, duplicate `parent_id` fee prevention.
- **Games & Nhiệm vụ du lịch xanh (B03–B04):**
  - Exactly 3 games exist (`Bạn hiểu Ba Vì đến đâu`, `Nhìn hình đoán địa danh`, `Nông trại Ba Vì`); no 4th game exists.
  - Game best reward delta: replay with lower/equal score grants `0 Xu`; replay with higher score grants only `newBestReward - oldBestReward`.
  - `Nhiệm vụ du lịch xanh` lives inside the mission system and updates task progress without extra invented conditions.
- **Hái lộc & NV20 (B04):**
  - Picking with `0` available turns is rejected; turns are earned via tasks only (not auto-granted 25/day).
  - Exact Xu milestone progression on a single local day:
    - `19` valid picks = `190 Xu` (NV20 not yet triggered).
    - `20`th valid pick = `190 + 10 (turn) + 250 (NV20) = 450 Xu` (two independent ledger entries: `+10` and `+250`).
    - `21`st valid pick = `460 Xu` (no second NV20).
    - `25`th valid pick = `500 Xu` (daily cap reached).
    - `26`th pick attempt on the same local day = rejected (`dailyUsedTurns` stays `25`, balance stays `500 Xu`, unused `availableTurns` untouched).
  - **Day rollover:** Advancing local date resets `dailyUsedTurns` to `0`, allows new picks up to `25/day` (if `availableTurns > 0`), allows NV20 once on the new day at turn `20`, while preserving prior Xu balance, `availableTurns`, and ledger history.
  - **Anti-duplication (reload & rapid clicks):** Reloading page or triggering rapid consecutive clicks at turn `20` or turn `25` never grants NV20 twice in the same day and never exceeds `25` daily picks.
  - **Storage / Quota failure:** Simulated `localStorage.setItem` failure / `QuotaExceededError` rolls back in-memory state cleanly without corrupting balance, turns, or NV20 claim state, and surfaces a clear error message.
- **Passport, Vouchers & Shop (B01–B07):** Check-in duplicate prevention, no negative Xu, no double redeem, expired voucher handling, local reload persistence, malformed JSON recovery, cart totals and demo order with zero external network transmission.
- **Cross-check:** Cross-check modules against `docs/client-private/` and `docs/DATA_CONTRACT.md`. Record actual test outcomes; never assume or fabricate PASS status.
