---
name: bavi-requirements
description: >-
  Ensure all features, copy, business rules, and scope match BaVi-Travel's customer specifications.
  Always activate before implementing or modifying any user-facing feature, route, copy, or rule.
---

# BaVi Requirements

Preserve confirmed customer functional requirements, navigation structure, copy, and agreed simulation boundaries.

## Authoritative Sources

1. Original customer exports in `docs/client-private/` (private, gitignored — read before implementing any module).
2. Condensed index in [docs/REQUIREMENTS.md](../../../docs/REQUIREMENTS.md).
3. Unresolved ambiguities in [docs/OPEN_QUESTIONS.md](../../../docs/OPEN_QUESTIONS.md).

## Mandatory Rules

1. **No `langnho.com` Reference:** Never imitate `langnho.com` layout, branding, or assets, even though the draft header mentions it.
2. **Exact Navigation & Simulation Scope:** Preserve the 5 main tabs (`Trang chủ`, `Khám phá Ba Vì`, `Hành trình Ba Vì`, `Dấu chân Ba Vì`, `Tinh hoa Ba Vì`). Keep all transactions, check-ins, vouchers, and profiles LocalStorage-only with honest simulation labels.
3. **Never Invent Missing Rules:** If a customer specification is incomplete or contradictory (e.g., unused Hái lộc turn expiry, shipping fees, partner terms, AI label), document it in `docs/OPEN_QUESTIONS.md` rather than inventing prices, partners, or mechanics.
4. **Protect Private Documents:** Never copy raw client exports into tracked files, never remove `docs/client-private/` from `.gitignore`, and never publish real PII, phone numbers, or credentials.
