# Work breakdown

Foundation & Design System first (A, both review): setup, design tokens, layout, routing, component API, schema, storage, asset registry, CI. Phase 01–06 (`F01`–`F04`, `A01`, `A02`) are complete and merged on `develop`. Phase 07.1–07.4 (Journey data contracts, 30-itinerary dataset `BV01`–`BV30`, mapping refinements, questionnaire/recommendation/cost engines, planner UI, schematic route map, itinerary details, save/share/simulated consultation `A06`) are implemented on `feature/bavi-journey` (local commits; not yet pushed/merged). Other business modules remain pending.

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
| A05 | A | Filtering, scoring, cost, exceptions, result UI | Done (Phase 07.3: pure engine + results UI, itemized cost & exceptions; provisional sub-scoring pending approval) |
| A06 | A | Map, save/share and consultation demo | Done (Phase 07.4: schematic GPS-pending map, LocalStorage save/reload/delete, privacy-safe share URL, simulated consultation modal) |
| B01 | B | Local profile + canonical reward ledger | Pending |
| B02 | B | Passport, check-in, 12 stamps, memories, milestones | Pending |
| B03 | B | Three confirmed games (Bạn hiểu Ba Vì đến đâu, Nhìn hình đoán địa danh, Nông trại Ba Vì) + delta reward logic | Pending |
| B04 | B | Hái lộc (10 Xu/turn, max 25/day), NV20 (+250 Xu at 20 turns/day), missions & Nhiệm vụ du lịch xanh | Pending |
| B05 | B | Voucher and wallet, expiry, terms | Pending |
| B06 | B | Shop catalog, details, favorites | Pending |
| B07 | B | Cart and demo order | Pending |
| T01 | A+B | Cross-module tests and asset replacement | Pending |
| T02 | A | Production deploy after approval | Pending |
