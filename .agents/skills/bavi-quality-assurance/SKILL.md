---
name: bavi-quality-assurance
description: >-
  Repeatable QA checklist for BaVi-Travel covering lint, typecheck, unit tests, production build,
  7-breakpoint browser inspection, accessibility, and honest reporting. Activate before completing
  any implementation phase.
---

# BaVi Quality Assurance

Verify every change objectively before reporting completion.

## Authoritative References

- [docs/TEST_CASES.md](../../../docs/TEST_CASES.md)

## Verification Runbook

1. **CLI Gate (all must exit 0):**
   - `npm run lint`
   - `npm run typecheck`
   - `npm run test`
   - `npm run build`
2. **Browser & Responsive Check (`http://localhost:5173/BaVi-Travel/`):**
   - Inspect `/` (Home) and active module routes (plus `/#/dev/components` in dev mode) across `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
   - Confirm zero horizontal overflow by checking inner container/header/card widths—never rely on `overflow-x: clip` to mask real overflow.
   - Verify header scroll state, mobile drawer, modal/drawer focus management, `Escape` key handling, visible `:focus-visible` contrast on light and dark surfaces, `prefers-reduced-motion`, asset fallback, and zero console/network errors.
3. **Git & Privacy Audit:** Verify `docs/client-private/` remains ignored (`git check-ignore -v`) and no secrets or private files are staged.
4. **Honest Reporting:** Never report tests or browser checks as passing unless actually executed after the final edit. Explicitly distinguish Chromium/Chrome testing from WebKit and real macOS/iOS Safari testing.
