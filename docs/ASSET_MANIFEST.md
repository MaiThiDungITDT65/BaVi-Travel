# Asset Handoff & Centralized Media Management

All official images and videos will be supplied by the client later. Temporary visuals use curated mood-based SVG/CSS editorial artwork clearly labeled as illustrative placeholders (`ẢNH MINH HỌA TẠM · CHỜ TƯ LIỆU KHÁCH HÀNG`), never pretending to be real Ba Vì photographs and never hotlinking external websites (including `langnho.com`).

## 1. Centralized Registry (`src/config/assets.ts`)

- `media` keeps top-level global overrides (`heroVideo`, `heroPoster`, `logo`).
- `ASSET_REGISTRY` maps stable feature slot IDs (`brand.logo`, `home.hero`, `home.intro`, `home.nature`, `home.heritage`, `home.experience`, `home.shop`, `home.news`, `explore.hero`, `destination.D01`–`destination.D20`, `news.hero`, `news.bai-1`–`bai-5` cover/inline slots, `news.bai-4.video`, `journey.hero`, and `journey.map.placeholder`) to `{ id, src, videoSrc, posterSrc, alt, recommendedSize, mood, status }`.
- `getDestinationAssetSlot(id)` resolves the canonical asset slot for any destination `D01`–`D20`.
- `getArticleAssetSlot(slotId)` resolves cover, inline figure, or documentary video slots for Ba Vì News (`bai-1`–`bai-5`).
- `getJourneyAssetSlot(slotId)` resolves Journey hero, map placeholder, or reused destination cover slots (`BV01`–`BV30`).
- `asset(path)` resolves relative paths against `import.meta.env.BASE_URL` (`/BaVi-Travel/`).
- `resolveAssetUrl(path)` blocks external HTTP(S) or protocol-relative hotlinks, enforcing local `public/` asset storage.
- `Media` (`src/components/ui/media.tsx`) supports `videoPath` (with `autoPlay muted loop playsInline` and `posterPath` fallback), `path` (with `loading="lazy"` and automatic fallback to placeholder artwork on load error), and locked `aspectRatio` containers so replacing assets requires **zero layout changes**.

## 2. Client Media Delivery Checklist

| Slot / Category | Proposed Path under `public/` | Suggested Size | Status |
|---|---|---|---|
| Logo (`brand.logo`) | `assets/branding/logo.svg` | Vector SVG | Pending |
| Hero TVC (`home.hero` video) | `assets/videos/bavi-tvc.mp4` | 1920×1080 MP4 H.264 | Pending |
| Hero Poster (`home.hero` poster) | `assets/images/home/hero.webp` | 2560×1440 WebP | Pending |
| Intro (`home.intro`) | `assets/images/home/intro.webp` | 1600×2000 WebP (4:5) | Pending |
| Explore — Nature (`home.nature`) | `assets/images/home/nature.webp` | 1600×2000 WebP | Pending |
| Explore — Heritage (`home.heritage`) | `assets/images/home/heritage.webp` | 1600×1200 WebP (4:3) | Pending |
| Explore — Experience (`home.experience`) | `assets/images/home/experience.webp` | 1600×1200 WebP (4:3) | Pending |
| Shop Showcase (`home.shop`) | `assets/images/home/shop.webp` | 1600×1200 WebP (4:3) | Pending |
| News Lead (`home.news`) | `assets/images/home/news.webp` | 1600×900 WebP (16:9) | Pending |
| Destination Hero (`explore.hero`) | `assets/images/explore/hero.webp` | 2560×1440 WebP (16:9) | Pending |
| Destination cards (`destination.D01`–`destination.D20`) | `assets/images/destinations/D01.webp` … `D20.webp` | 1600×1200 WebP (4:3) | Pending |
| Destination galleries | `assets/images/destinations/<id>-01.webp` | 1600×1200 WebP (4:3) | Pending |
| News Masthead (`news.hero`) | `assets/images/news/hero.webp` | 2560×1440 WebP (16:9) | Pending |
| News articles cover (`news.bai-1.cover`–`bai-5.cover`) | `assets/images/news/bai-1.webp` … `bai-5.webp` | 1600×900 WebP (16:9) | Pending |
| News inline figures (`news.bai-1.img-1`–`bai-5.img-3`) | `assets/images/news/<id>-<n>.webp` | 1600×900 WebP (16:9) | Pending |
| News Bài 4 documentary (`news.bai-4.video`) | `assets/videos/bavi-khong-gian-phat-trien-moi.mp4` | 1920×1080 MP4 H.264 | Pending |
| Journey Hero (`journey.hero`) | `assets/images/journey/hero.webp` | 2560×1440 WebP (16:9) | Pending |
| Journey Map Illustration (`journey.map.placeholder`) | `assets/images/journey/map-placeholder.webp` | 1600×1000 WebP (16:10) | Pending |
| Products | `assets/images/products/<id>-01.webp` | 1200×1200 WebP (1:1) | Pending |
| Passport Stamps (P01–P12) | `assets/images/passport/<id>.svg` | Vector SVG | Pending |
| Games (Game 02 photos) | `assets/images/games/<id>.webp` | Variable WebP | Pending |
| Vouchers | `assets/images/vouchers/<id>.webp` | 1200×700 WebP | Pending |

Developer A owns `src/config/assets.ts` and updates `ASSET_REGISTRY` as client assets are approved.
