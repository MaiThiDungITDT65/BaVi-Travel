# Asset Handoff & Centralized Media Management

All media slots are centrally registered in `src/config/assets.ts` and resolve under Vite's `BASE_URL` (`/BaVi-Travel/`). External hotlinks are blocked by `resolveAssetUrl()`. Missing or pending media fall back to curated mood-based editorial artwork labeled cleanly (`HÌNH ẢNH ĐANG CẬP NHẬT`).

## 1. Phase 08.6.1 + 08.6.2 Integration Status

- **Official client brand logo & favicon (`public/assets/branding/`, 4 WebP files):**
  - `bavi-logo-header-light-bg.webp` — solid warm-ivory Header (original colors & proportions preserved, `filter: none`, `object-fit: contain`).
  - `bavi-logo-header-dark-bg.webp` — transparent hero Header & dark forest Footer.
  - `bavi-logo-full.webp` — registered full logo & slogan asset.
  - `bavi-icon.webp` — favicon (`index.html`).
- **71 client & approved supplementary photographs** under `public/assets/images/`:
  - `destinations/`: **36 files** (covering **20/20** canonical destinations `D01`–`D20`, including `D02`, `D03` ×2, `D16`, `D19`).
  - `news/`: **13 files** (Bài 1–5; first image reused as cover; Bài 2 & Bài 4 share `bai-2-img-1.jpg`; Bài 3 keeps 2 confirmed images).
  - `shop/`: **22 files** (7 matched SKUs `sp-01`–`sp-06`, `sp-09` + 7 editorial specialty showcases including `con-bo-vang-ba-vi-ocop.jpg`).
- **12 clean SVG passport stamps** under `public/assets/images/passport/stamps/p01.svg`–`p12.svg` (byte-identical to `bavi-stamps-clean.zip`, zero `DEMO` labels, wired via `StampSeal.tsx`).
- **Original binary files preserved untouched** (no resizing, recompression, format conversion, or watermark removal).
- **Local staging/private files excluded via `.gitignore`**: `docs/client-private/`, `review/`, `README-media.md`, `media-mapping.csv`, `news-reuse.csv`.
- **Videos remain pending** (`home.hero.videoSrc`, `news.bai-4.video`).

## 2. Supplementary Assets Integrated in Phase 08.6.2 (8 Files, Credits Preserved)

| Slot / Target | Path under `public/` | Source / Credit | Notes |
|---|---|---|---|
| `destination.D02` + Game 02 (`lg3`) | `assets/images/destinations/rung-thong-cot-400m.jpg` | Cùng Phượt | Watermark preserved |
| `destination.D03` | `assets/images/destinations/rung-hoa-da-quy.jpg` | Vườn quốc gia Ba Vì | Cover |
| `destination.D03` gallery | `assets/images/destinations/rung-hoa-da-quy-02.jpg` | Vườn quốc gia Ba Vì | Second gallery photo |
| `destination.D16` + Journey `BV14` | `assets/images/destinations/nong-trai-trai-nghiem.webp` | Kim Thoa / Người Đưa Tin | Fishing activity reference (no partner claim) |
| `destination.D19` | `assets/images/destinations/co-so-gioi-thieu-dac-san.jpg` | COBOVAMILK / Cổng TTĐT xã Suối Hai | OCOP event display (explicitly NOT storefront) |
| `sp-02` (`sua-chua-de-len-men-tu-nhien`) | `assets/images/shop/sua-chua-con-de-sua-chi-vang.png` | Công ty CP Sữa Chị Vàng Ba Vì / Bình chọn hàng Việt | Synced copy: cow + goat yogurt; reference price/stock |
| `sp-04` (`caramen-sua-tuoi-cao-nguyen`) | `assets/images/shop/caramen-con-bo-vang.png` | COBOVAMILK | Synced packaging: **12 cốc / hộp**; reference price/stock |
| `D19` gallery + Shop Specialty Showcase | `assets/images/shop/con-bo-vang-ba-vi-ocop.jpg` | COBOVAMILK / Cổng TTĐT xã Suối Hai | OCOP display reference (NOT website logo) |

## 3. Centralized Registry (`src/config/assets.ts`)

- `BRAND_LOGOS`: `{ headerLight, headerDark, full, icon }`.
- `media`: `heroVideo: null`, `heroPoster: 'assets/images/news/bai-2-img-1.jpg'`, `logo: BRAND_LOGOS.headerLight`.
- Helpers: `getDestinationAssetSlot(id)`, `getArticleAssetSlot(slotId)`, `getJourneyAssetSlot(slotId)`, `getPassportStampAssetSlot(stampId)`, `asset(path)`, `resolveAssetUrl(path)`.
- **Coverage:** `20/20` destinations ready · `30/30` journey covers ready · `5/5` Game 02 landmarks ready · `12/12` passport stamps ready · `7/12` shop SKUs with real product photography + `7` specialty showcase sets.

## 4. Remaining Pending / Fallback Slots

| Slot / Category | Status | Notes |
|---|---|---|
| Hero TVC (`home.hero.videoSrc`) | Pending | Official MP4 H.264 1920×1080 TVC (to be added later) |
| News Bài 4 Documentary (`news.bai-4.video`) | Pending | Official MP4 + poster (to be added later) |
| News Bài 3 `img-3` (`news.bai-3.img-3`) | Pending | Source doc only confirms 2 images |
| Journey Map Illustration (`journey.map.placeholder`) | Pending | Awaits verified GPS coordinates / official map |
| Shop Demo SKUs (`5/12`) | Fallback SVG | `sp-07`, `sp-08`, `sp-10`, `sp-11`, `sp-12` keep `public/images/shop-demo/*.svg` |
| Public redistribution rights | Confirm before deploy | Verify copyright/attribution on watermarked press/source images before production deploy |

Developer A owns `src/config/assets.ts` and updates `ASSET_REGISTRY` as additional client assets are approved.
