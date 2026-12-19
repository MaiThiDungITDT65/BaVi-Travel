# Asset Handoff & Centralized Media Management

All media slots are centrally registered in `src/config/assets.ts` and resolve under Vite's `BASE_URL` (`/BaVi-Travel/`). External hotlinks are blocked by `resolveAssetUrl()`. Missing or unconfirmed media gracefully fall back to curated mood-based editorial artwork labeled clearly as illustrative placeholders (`ẢNH MINH HỌA TẠM · CHỜ TƯ LIỆU KHÁCH HÀNG`).

## 1. Phase 08.6.1 Integration Status

- **63 client photographs integrated** under `public/assets/images/`:
  - `destinations/`: 31 files (covering **16/20** canonical destinations `D01`–`D20` with multi-image galleries where supplied).
  - `news/`: 13 files (covering Bài 1–5; first image reused as cover; Bài 2 & Bài 4 share `bai-2-img-1.jpg`; Bài 3 has 2 confirmed images).
  - `shop/`: 19 files (mapped to 5 matching SKUs + 6 editorial specialty showcases; `che-ba-trai` shares `destinations/doi-che-ba-trai-02.jpg`).
- **Original binary files preserved untouched** (no resizing, recompression, or format conversion).
- **Local curatorial staging files excluded via `.gitignore`** (`review/`, `README-media.md`, `media-mapping.csv`, `news-reuse.csv`, and `docs/client-private/`).
- **Videos remain pending** (not integrated in Phase 08.6.1).

## 2. Centralized Registry (`src/config/assets.ts`)

- `media`:
  - `heroVideo`: `null` (pending)
  - `heroPoster`: `'assets/images/news/bai-2-img-1.jpg'` (reused panoramic aerial view)
  - `logo`: `null` (pending)
- Helpers:
  - `getDestinationAssetSlot(id)` — resolves `destination.D01`–`destination.D20`.
  - `getArticleAssetSlot(slotId)` — resolves `news.bai-1`–`bai-5` cover, inline figures, and `news.bai-4.video`.
  - `getJourneyAssetSlot(slotId)` — resolves `journey.hero`, `journey.map.placeholder`, or reused destination cover slots for `BV01`–`BV30` (`29/30` templates display real destination photos; `BV14` keeps fallback for `D16`).
  - `asset(path)` / `resolveAssetUrl(path)` — resolves relative paths against `/BaVi-Travel/` and blocks external HTTP(S) URLs.

## 3. Integrated Client Assets (`status: 'ready'`)

| Slot / Area | Path(s) under `public/` | Notes |
|---|---|---|
| Home Hero poster (`home.hero`) | `assets/images/news/bai-2-img-1.jpg` | Reused panorama; `videoSrc: null` (TVC pending) |
| Home Intro (`home.intro`) | `assets/images/news/bai-1-img-1.jpg` | Sea of clouds & sunrise over Tản Viên |
| Home Nature (`home.nature`) | `assets/images/destinations/thien-son-suoi-nga.webp` | Reused from `D05` |
| Home Heritage (`home.heritage`) | `assets/images/destinations/den-thuong-02.jpg` | Reused from `D10` gallery |
| Home Experience (`home.experience`) | `assets/images/destinations/ao-vua.webp` | Reused from `D07` |
| Home Shop (`home.shop`) | `assets/images/shop/banh-sua-ba-vi.webp` | Reused from `shop.specialty.banh-sua` |
| Home News (`home.news`) | `assets/images/news/bai-1-img-1.jpg` | Reused from Bài 1 cover |
| Explore Hero (`explore.hero`) | `assets/images/destinations/vuon-quoc-gia-ba-vi.webp` | Reused from `D01` |
| News Masthead (`news.hero`) | `assets/images/news/bai-1-img-4.png` | Distinct from Featured Article Bài 1 cover |
| Journey Hero (`journey.hero`) | `assets/images/news/bai-4-img-2.jpg` | Forest pass road through Vườn quốc gia Ba Vì |
| Shop Hero (`shop.hero`) | `assets/images/destinations/hai-che-thuong-tra.jpg` | Tea harvesting in Ba Vì |
| Destinations (`16/20`) | `D01`, `D04`–`D15`, `D17`, `D18`, `D20` under `assets/images/destinations/` | Multi-image galleries wired for `D01`, `D04`, `D09`–`D14`, `D17`, `D18`, `D20` (all 31 destination files) |
| Game 02 (*Nhìn hình đoán địa danh*) | Reuses `destination.D04`, `D13`, `D08`, `D14` | Zoomed photo clue before answer, full view after; `D02` keeps SVG fallback |
| News Bài 1 | `assets/images/news/bai-1-img-1.jpg`, `bai-1-img-2.png`, `bai-1-img-3.jpg`, `bai-1-img-4.png` | `img-1` reused as cover; top cover deduplicates inline `img-1`; source note kept (`VTV Times` on `img-2`) |
| News Bài 2 | `assets/images/news/bai-2-img-1.jpg`, `bai-2-img-2.jpg` | `bai-2-img-1.jpg` reused as cover |
| News Bài 3 | `assets/images/news/bai-3-img-1.jpg`, `bai-3-img-2.jpg` | Only 2 confirmed images; `img-3` remains pending fallback |
| News Bài 4 | `assets/images/news/bai-2-img-1.jpg` (shared cover & `img-1`), `bai-4-img-2.jpg`, `bai-4-img-3.jpg` | Shares panorama with Bài 2; documentary video remains pending |
| News Bài 5 | `assets/images/news/bai-5-img-1.jpg`, `bai-5-img-2.jpg`, `bai-5-img-3.jpg` | `img-1` reused as cover; `sourceNote: Báo Hà Nội Mới` preserved |
| Shop matching SKUs (`5/12`) | `sp-01` (`banh-sua-ba-vi.webp`), `sp-03` (`mat-ong-ba-vi.webp`), `sp-05` (`che-ba-trai-02.webp` + `destinations/doi-che-ba-trai-02.jpg`), `sp-06` (`duoc-lieu-ba-vi-01..03.jpg`), `sp-09` (`tho-cam-nguoi-muong-02.jpg`, `01.jpg`) | Multi-image detail galleries; no photo misassigned to unrelated SKUs |
| Shop Editorial Specialty Showcase | `sua-tuoi-ba-vi.jpg`, `ga-doi-ba-vi-01..03`, `da-dieu-ba-vi.jpg`, `khoai-lang-dong-thai.jpg`, `mien-dong-minh-hong-01..02.jpg`, `trang-phuc-nguoi-dao-01..03.jpg` | Displayed in *"Khám phá sản vật bản địa"* strip with `ImageGallery` modal |

## 4. Remaining Pending / Missing Slots (`status: 'pending'`)

| Slot / Category | Status | Notes |
|---|---|---|
| Logo (`brand.logo`) | Pending | Official SVG vector logo not yet delivered |
| Hero TVC (`home.hero` `videoSrc`) | Pending | Official MP4 H.264 1920×1080 TVC (next media phase) |
| News Bài 4 Documentary (`news.bai-4.video`) | Pending | Official MP4 + poster (next media phase) |
| Destinations `D02`, `D03`, `D16`, `D19` | Pending | No confirmed photo supplied yet (Rừng thông cốt 400 m, Rừng hoa dã quỳ, Nông trại trải nghiệm, Cơ sở giới thiệu đặc sản) |
| News Bài 3 `img-3` (`news.bai-3.img-3`) | Pending | Bài 3 only has 2 confirmed Drive links in source doc |
| Journey Map Illustration (`journey.map.placeholder`) | Pending | Awaits verified GPS coordinates / official map |
| Shop Demo SKUs (`7/12`) | Fallback SVG | `sp-02`, `sp-04`, `sp-07`, `sp-08`, `sp-10`, `sp-11`, `sp-12` keep `public/images/shop-demo/*.svg` until authentic SKU photos are delivered |
| Passport Stamps (`P01`–`P12`) | Fallback SVG | Existing inline SVG stamps |
| Voucher & Game 01/03 artwork | Fallback SVG | Existing UI artwork |
| Public redistribution rights | Confirm before deploy | Verify copyright/attribution (e.g., watermarked agency/press images) prior to production deployment |

Developer A owns `src/config/assets.ts` and updates `ASSET_REGISTRY` as additional client assets are approved.
