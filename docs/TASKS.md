# Work breakdown

Foundation & Design System first (A, both review): setup, design tokens, layout, routing, component API, schema, storage, asset registry, CI. Phase 01–06 (`F01`–`F04`, `A01`, `A02`) are complete and merged on `develop`. Phase 07.1–07.2 (Journey data contracts, 30-itinerary dataset `BV01`–`BV30`, mapping refinements, questionnaire/recommendation/cost engines) are implemented on `feature/bavi-journey` (local commits; UI remains pending for Phase 07.3+). Other business modules remain pending.

| ID | Owner | Task | Status |
|---|---|---|---|
| F01 | A | Install dependencies, lockfile, lint/typecheck/test/build | Done |
| F02 | A | Visual desktop/mobile review; Cinematic Homepage + full client intro copy | Done |
| F03 | A+B | Confirm schema, canonical IDs, route contracts, open questions | Done |
| F04 | A | Shared UI components, Motion, accessibility, Dev Showcase, integration hooks | Done |
| A01 | A | Explore and detail pages, favorites | Done |
| A02 | A | Five News articles | Done |
| A03 | A | All 30 itinerary templates and verified destination dataset | In Progress (Phase 07.1: Contracts & 30-itinerary dataset done; partner/GPS verification pending) |
| A04 | A | Six-question planner and conditional accommodation | In Progress (Phase 07.2: logic & validation done; UI pending for Phase 07.3+) |
| A05 | A | Filtering, scoring, cost, exceptions, result UI | In Progress (Phase 07.2: pure engine & tests done; result UI pending for Phase 07.3+) |
| A06 | A | Map, save/share and consultation demo | Pending |
| B01 | B | Local profile + canonical reward ledger | Pending |
| B02 | B | Passport, check-in, 12 stamps, memories, milestones | Pending |
| B03 | B | Three confirmed games (Bạn hiểu Ba Vì đến đâu, Nhìn hình đoán địa danh, Nông trại Ba Vì) + delta reward logic | Pending |
| B04 | B | Hái lộc (10 Xu/turn, max 25/day), NV20 (+250 Xu at 20 turns/day), missions & Nhiệm vụ du lịch xanh | Pending |
| B05 | B | Voucher and wallet, expiry, terms | Pending |
| B06 | B | Shop catalog, details, favorites | Pending |
| B07 | B | Cart and demo order | Pending |
| T01 | A+B | Cross-module tests and asset replacement | Pending |
| T02 | A | Production deploy after approval | Pending |
