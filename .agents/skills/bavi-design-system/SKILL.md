---
name: bavi-design-system
description: >-
  Enforce BaVi-Travel's approved Cinematic Tourism × Premium Experience visual direction, tokens,
  shared UI components, typography, accessibility, and responsive standards. Always activate before
  creating or modifying UI, CSS, layouts, or components.
---

# BaVi Design System

Maintain the approved **Cinematic Tourism × Premium Experience** direction across all pages and modules.

## Authoritative References

- Read [docs/DESIGN_SYSTEM.md](../../../docs/DESIGN_SYSTEM.md) and [src/styles/tokens.css](../../../src/styles/tokens.css) before writing CSS or components.
- Inspect live component contracts in [src/components/ui/index.tsx](../../../src/components/ui/index.tsx) (and `/#/dev/components` in dev mode).

## Mandatory Rules

1. **Approved Palette & Fonts:** Use only CSS tokens from `src/styles/tokens.css` (`#123D30`, `#64845B`, `#F8F5ED`, `#E1B54B`, `#202820`, `#FFFFFF`) and `Montserrat Variable` + `Playfair Display Variable` with full Vietnamese diacritics.
2. **Reuse Shared UI:** Always import shared primitives, cards, forms, navigation, and overlays from `src/components/ui` instead of building duplicate buttons, modals, drawers, inputs, or cards.
3. **Editorial Restraint:** Avoid SaaS admin dashboard aesthetics, glassmorphism, heavy gradients, excessive rounded cards, or referencing `langnho.com`.
4. **Accessibility & Responsive Floor:** Maintain `>= 44×44px` interactive targets, visible `:focus-visible` outlines, `prefers-reduced-motion` support, and zero horizontal overflow from `320px` to `1920px`.
5. **CSS Ownership:** Do not edit `tokens.css`, `global.css`, `ui.css`, or `layout.css` without team coordination; scope module-specific CSS inside `src/features/<module>/`.
