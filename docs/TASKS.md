# Work breakdown

Foundation & Design System first (A, both review): setup, design tokens, layout, routing, component API, schema, storage, asset registry, CI. Phase 01–08 (`F01`–`F04`, `A01`, `A02`, `A04`–`A06`, `B01`–`B07`, `T01`) are complete on `integration/bavi-ab` (awaiting PR/merge approval to `develop`). `A03` stays In Progress pending live GPS/partner data; `T02` (deploy) remains Pending approval.

| ID | Owner | Task | Status |
|---|---|---|---|
| F01 | A | Install dependencies, lockfile, lint/typecheck/test/build | Done |
| F02 | A | Visual desktop/mobile review; Cinematic Homepage + full client intro copy | Done |
| F03 | A+B | Confirm schema, canonical IDs, route contracts, open questions | Done |
| F04 | A | Shared UI components, Motion, accessibility, Dev Showcase, integration hooks | Done |
| A01 | A | Explore and detail pages, favorites | Done |
| A02 | A | Five News articles | Done |
| A03 | A | All 30 itinerary templates and verified destination dataset | In Progress (Phase 07.1: Contracts & 30-itinerary dataset done; partner/GPS verification pending) |
| A04 | A | Six-question planner and conditional accommodation | Done (Phase 07.3: UI, validation, conditional overnight stay & Passport consent) |
| A05 | A | Filtering, scoring, cost, exceptions, result UI | Implemented through Phase 08.8. The planner opens the ranked BV01–BV30 catalog when no itinerary passes the strict filters. Manual responsive and scroll acceptance pending. Provisional sub-scoring pending approval. |
| A06 | A | Itinerary details, save/share and consultation demo | Implemented. Phase 08.8.1 removes the route map and location chips from Journey details. LocalStorage save/reload/delete, privacy-safe share URL and simulated consultation remain available. |
| B01 | B | Local profile + canonical reward ledger | Done (T01 verified on `integration/bavi-ab`) |
| B02 | B | Passport, check-in, 12 stamps, memories, milestones | Done (T01 verified on `integration/bavi-ab`) |
| B03 | B | Three confirmed games (Bạn hiểu Ba Vì đến đâu, Nhìn hình đoán địa danh, Nông trại Ba Vì) + delta reward logic | Done (T01 verified on `integration/bavi-ab`) |
| B04 | B | Hái lộc (10 Xu/turn, max 25/day), NV20 (+250 Xu at 20 turns/day), missions & Nhiệm vụ du lịch xanh | Done (T01 verified on `integration/bavi-ab`) |
| B05 | B | Voucher and wallet, expiry, terms | Done (T01 verified on `integration/bavi-ab`) |
| B06 | B | Shop catalog, details, favorites | Done (Phase 08.7: 12/12 real product photos, 5 replacements with `Liên hệ`/`Trưng bày`, dynamic 4/6/2 counts, safe cart/favorite migration) |
| B07 | B | Cart and demo order | Done (T01 verified; Phase 08.7 blocks adding non-purchasable contact/showcase items) |
| T01 | A+B | Cross-module tests and asset replacement | Done (Phase 08.7: Passport grid fix, compact mobile UX + collapsible filters, 75 photos + 4 logo WebPs + 12 clean SVG stamps; 118/118 tests + 14-viewport Chrome QA; videos pending) |
| T02 | A | Production deploy after approval | Pending |
