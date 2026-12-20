# Asset Handoff & Centralized Media Management

All media slots are centrally registered in `src/config/assets.ts` and resolve under Vite's `BASE_URL` (`/BaVi-Travel/`). External hotlinks are blocked by `resolveAssetUrl()`. Missing or pending media fall back to curated mood-based editorial artwork labeled cleanly (`HÌNH ẢNH ĐANG CẬP NHẬT`).

## 1. Phase 08.7 Integration Status

- **Official client brand logo & favicon (`public/assets/branding/`, 4 WebP files):**
  - `bavi-logo-header-light-bg.webp` — solid warm-ivory Header (original colors & proportions preserved, `filter: none`, `object-fit: contain`).
  - `bavi-logo-header-dark-bg.webp` — transparent hero Header & dark forest Footer.
  - `bavi-logo-full.webp` — full logo & slogan asset.
  - `bavi-icon.webp` — favicon (`index.html`).
- **75 real photographs under `public/assets/images/`:**
  - `destinations/`: **36 files** (**20/20** canonical destinations `D01`–`D20`).
  - `news/`: **13 files** (Bài 1–5; Bài 2 & Bài 4 share `bai-2-img-1.jpg`; Bài 3 keeps 2 confirmed images).
  - `shop/`: **26 files** (**12/12** products use real photographs — zero demo SVGs remain in active catalog — plus `5` additional specialty showcase sets).
- **12 clean SVG passport stamps** under `public/assets/images/passport/stamps/p01.svg`–`p12.svg` (zero `DEMO` labels).
- **Original binary files preserved untouched** (no resizing, recompression, watermark removal, or color editing).
- **Excluded / not integrated:** `review/khong-tich-hop/` (*bột sắn dây Trâm An* — NOT confirmed Ba Vì origin), `docs/client-private/`, `review/`, and root CSV/README staging files.
- **Videos remain pending** (`home.hero.videoSrc`, `news.bai-4.video`).

## 2. Phase 08.7 Shop Real Product Replacements (5 Products)

Retired legacy IDs (`sp-07`, `sp-08`, `sp-10`, `sp-11`, `sp-12`) are safely stripped from persisted carts/favorites on `hydrate()` while preserving valid items (`sp-01`–`sp-06`, `sp-09`) and order history.

| Old Slot | New Product ID | Name | Path(s) under `public/` | Mode / Price | Rights / Source |
|---|---|---|---|---|---|
| SP07 | `sp-mien-dong-minh-hong` | Miến dong Minh Hồng | `assets/images/shop/mien-dong-minh-hong-01.jpg`, `-02.jpg` | `contact` / `Liên hệ` | `client-provided` · langngheviet.com.vn |
| SP08 | `sp-chuoi-say-deo-thuan-my` | Chuối sấy dẻo Thuần Mỹ | `assets/images/shop/chuoi-say-deo-thuan-my.jpg` | `contact` / `Liên hệ` | `rights-pending` · cn.hn.check.net.vn (500 g/hộp) |
| SP10 | `sp-khoai-lang-dong-thai` | Khoai lang Đồng Thái (tươi) | `assets/images/shop/khoai-lang-dong-thai.jpg` | `contact` / `Liên hệ` | `client-provided` · check.net.vn |
| SP11 | `sp-qua-luu-niem-be-nui` | Quà lưu niệm Bé Núi — HTX Ba Vì GREEN | `assets/images/shop/be-nui-ba-vi-green-su-kien.avif` | `showcase` / `Liên hệ` | `rights-pending` · NVCC / giaoduc.net.vn (`object-position: center bottom`, event display photo) |
| SP12 | `sp-che-uop-huong-thanh-thiet` | Chè ướp hương Thanh Thiết – Ba Vì | `assets/images/shop/che-thanh-thiet-ba-vi.jpg`, `-02.jpg` | `contact` / `Liên hệ` | `rights-pending` · hoptacxa.vn |

- **Dynamic showcase group counts:** `Đặc sản Ba Vì` (**4**), `Nông sản địa phương` (**6**), `Tinh hoa thủ công` (**2**) — total **12**.
- **Specialty showcase strip (5 remaining sets):** `Sữa tươi Ba Vì`, `Gà đồi Ba Vì` (3 photos), `Chăn nuôi đà điểu Ba Vì`, `Trang phục thêu tay người Dao` (3 photos), `Đặc sản sữa OCOP Con Bò Vàng Ba Vì`.

## 3. Remaining Pending Items & Rights Notes

| Slot / Category | Status | Notes |
|---|---|---|
| Hero TVC (`home.hero.videoSrc`) | Pending | Official MP4 H.264 1920×1080 TVC |
| News Bài 4 Documentary (`news.bai-4.video`) | Pending | Official MP4 + poster |
| News Bài 3 `img-3` (`news.bai-3.img-3`) | Pending | Source doc only confirms 2 images |
| Journey Map Illustration (`journey.map.placeholder`) | Pending | Awaits verified GPS coordinates / official map |
| Public redistribution rights | Confirm before deploy | Verify usage rights for `rights-pending` external/watermarked images (`chuoi-say-deo-thuan-my.jpg`, `be-nui-ba-vi-green-su-kien.avif`, `che-thanh-thiet-ba-vi*.jpg`, `D02`, `D03`, `D16`, `D19`, `sp-02`, `sp-04`, press photos) before public deploy |

Developer A owns `src/config/assets.ts` and updates `ASSET_REGISTRY` as additional client assets are approved.
