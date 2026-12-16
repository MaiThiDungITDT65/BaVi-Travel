# Acceptance checklist

## Foundation & Shared Data Contract (Executed in Chrome / CLI)
- Install (`npm ci`), lockfile, `lint`, `typecheck`, `build`, preview under `/BaVi-Travel/`, five routes, 404, mobile nav, no horizontal overflow across `320/375/390/768/1024/1440/1920px`, keyboard focus & skip-link, reduced motion, video fallback, reload/hash routes, no console errors. Still unverified: WebKit and real macOS/iOS Safari; Playwright E2E suite not yet installed.
- **Shared Contract Unit Tests (`tests/`):** Storage read/write, malformed JSON, quota failure (`QuotaExceededError`), unavailable storage, schema migration (`v0 -> v1`), future schema (`unsupported-version`) without overwrite, strict multi-step migration gap (`migration-failed`), `writeAtomicSnapshot`, stable ID uniqueness (`D01`–`D20`, `P01`–`P12`, `V01`–`V20`), parent-child fee deduplication (`D02/D03/D04 -> D01`), `BV30` 4-day/3-night & custom trip duration validation/normalization (rejecting negative/contradictory specs), `23:59 -> 00:00` local midnight rollover (`toLocalDateKey` + `buildNv20ClaimKey`), business constants consistency (3 games, Hái lộc 10 Xu/25 max, NV20 +250 Xu at 20 turns, Journey score weights = 100), and Header Bridge sync (partial updates, negative clamping, profile switch/logout reset without wiping Dev A favorites, consent denial/revocation with stable frozen array reference).
- **Phase 05 Explore & Destination Detail (`tests/explore.test.ts` + Chrome DevTools):** `20` canonical destinations (`D01`–`D20`) & parent-child integrity, `D15`–`D20` service-group flags without fake GPS, 12 `STAMP_REGISTRY` links, accented/unaccented Vietnamese search (`den thuong`, `vuon quoc gia`, `da quy`, `ban mien`), filters + `EmptyState` + clear filters, `useDestinationFavoritesStore` persistence across reload, `malformed-json` recovery, `quota-exceeded` rollback, `useHeaderBridge` sync preserving Dev B count, Detail routing (`D01`, sub-place `D04`, service group `D15`, invalid 404), Gallery + modal Lightbox, `0` horizontal overflow across `320/375/390/768/1024/1440/1920px`, and `0` console/app errors in Chrome. *(WebKit and real macOS/iOS Safari remain unverified).*
- **Phase 06 Ba Vì News (`tests/news.test.ts` + Chrome DevTools):** đủ 5 bài (`bai-1`–`bai-5`), ID/slug duy nhất, truy xuất slug/ID hợp lệ & không hợp lệ, tìm kiếm tiếng Việt có dấu/không dấu, `relatedDestinationIds` hợp lệ, asset slot hợp lệ (`pending`, không hotlink), bài liên quan. Chrome (trước bản sửa cuối): Trang chủ -> chi tiết bài, tìm kiếm `du thuyen`, EmptyState, lọc chủ đề, 5 trang bài + video slot Bài 4 + nguồn Bài 5, liên kết sang `/kham-pha/<slug>`, 404, reload, 0 tràn ngang tại 320/375/390/768/1024/1440/1920px, 0 lỗi console, 0 request lỗi. **Chưa kiểm lại trên trình duyệt** hai sửa cuối (class tiêu đề `bv-article-headline`, định dạng ngày ở danh sách) do hết quota subagent trình duyệt; mới xác minh bằng lint/typecheck/test/build. WebKit và Safari thực tế chưa kiểm thử.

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
