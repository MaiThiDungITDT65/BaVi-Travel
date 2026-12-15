---
name: bavi-asset-management
description: >-
  Manage replaceable image and video placeholders, centralized asset registry, and base-path URL
  resolution for BaVi-Travel. Activate when adding media slots, replacing client assets, or
  updating ASSET_MANIFEST.md.
---

# BaVi Asset Management

Manage all images, Hero TVC video, poster fallbacks, and brand logos through a single centralized registry.

## Authoritative References

- [src/config/assets.ts](../../../src/config/assets.ts)
- [docs/ASSET_MANIFEST.md](../../../docs/ASSET_MANIFEST.md)
- [src/components/ui/media.tsx](../../../src/components/ui/media.tsx)

## Mandatory Rules

1. **Wait for Official Media:** Real photos, TVC videos, stamps, and logo will be supplied by the client later. Never steal or hotlink assets from external websites (including `langnho.com`).
2. **Honest Placeholders:** Use `Media` with mood-appropriate illustrative SVG artwork clearly labeled as temporary illustrative media (`ẢNH MINH HỌA TẠM · CHỜ TƯ LIỆU KHÁCH HÀNG`). Never present placeholders as real Ba Vì photographs.
3. **Centralized Path Resolution:** Register new slots in `ASSET_REGISTRY` (`src/config/assets.ts`) with relative paths under `public/` and resolve all URLs via `asset()` / `resolveAssetUrl()` so `/BaVi-Travel/` GitHub Pages base path works cleanly.
4. **Zero-Layout-Shift Replacement:** Always specify locked `aspectRatio` or container dimensions so swapping in client media requires updating `src/config/assets.ts` only.
