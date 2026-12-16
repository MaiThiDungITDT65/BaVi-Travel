# Work breakdown

Foundation & Design System first (A, both review): setup, design tokens, layout, routing, component API, schema, storage, asset registry, CI. Phase 01 (Foundation validation), Phase 02 (Premium UI/UX, Design System, Header/Footer, Shared Component Library, Cinematic Homepage, Motion & Asset Registry), Phase 03 (GitHub Integration & Team Handover), and Phase 03.1 (Requirements Sync & Developer B Handover) are complete. Phase 04 technical implementation of `F03` (shared TypeScript contracts, D01–D20/P01–P12 constants, BV30 duration support, hardened storage, and Header bridge) is complete and awaiting A+B joint review before merging into `develop`. Deep business modules remain pending.

| ID | Owner | Task | Status |
|---|---|---|---|
| F01 | A | Install dependencies, lockfile, lint/typecheck/test/build | Done |
| F02 | A | Visual desktop/mobile review; Cinematic Homepage + full client intro copy | Done |
| F03 | A+B | Confirm schema, canonical IDs, route contracts, open questions | Done (Technical — Pending A+B Joint Review) |
| F04 | A | Shared UI components, Motion, accessibility, Dev Showcase, integration hooks | Done |
| A01 | A | Explore and detail pages, favorites | Pending |
| A02 | A | Five News articles | Pending |
| A03 | A | All 30 itinerary templates and verified destination dataset | Pending |
| A04 | A | Six-question planner and conditional accommodation | Pending |
| A05 | A | Filtering, scoring, cost, exceptions, result UI | Pending |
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
