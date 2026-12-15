export type MediaMood = 'forest' | 'heritage' | 'tea' | 'lake' | 'craft' | 'news';

export interface AssetSlot {
  id: string;
  src: string | null;
  videoSrc?: string | null;
  posterSrc?: string | null;
  alt: string;
  recommendedSize: string;
  mood: MediaMood;
  status: 'pending' | 'ready';
}

/**
 * Legacy compatibility surface used by Foundation layout & Home Hero.
 * Set relative paths under `public/` only after client approves official assets.
 * Never assign external hotlinks.
 */
export const media = {
  heroVideo: null as string | null,
  heroPoster: null as string | null,
  logo: null as string | null,
};

/**
 * Centralized asset registry for Phase 02+ visual slots.
 * All official imagery & TVC videos will be supplied by the client later.
 * Replacing `src` / `videoSrc` here swaps media globally with zero layout changes.
 */
export const ASSET_REGISTRY: Record<string, AssetSlot> = {
  'brand.logo': {
    id: 'brand.logo',
    src: media.logo,
    alt: 'Logo chính thức Ba Vì Travel',
    recommendedSize: 'SVG vector (chiều cao đề xuất 44–56px)',
    mood: 'forest',
    status: 'pending',
  },
  'home.hero': {
    id: 'home.hero',
    src: media.heroPoster,
    videoSrc: media.heroVideo,
    posterSrc: media.heroPoster,
    alt: 'TVC & Toàn cảnh Ba Vì — Điểm đến du lịch xanh',
    recommendedSize: 'Video MP4 H.264 1920x1080 + Poster WebP 2560x1440',
    mood: 'forest',
    status: 'pending',
  },
  'home.intro': {
    id: 'home.intro',
    src: null,
    alt: 'Dãy núi Tản Viên và thiên nhiên Ba Vì nhìn từ phía Tây Hà Nội',
    recommendedSize: '1600x2000 WebP (4:5)',
    mood: 'tea',
    status: 'pending',
  },
  'home.nature': {
    id: 'home.nature',
    src: null,
    alt: 'Vườn quốc gia Ba Vì, Thiên Sơn – Suối Ngà, Hồ Suối Hai, Đồi chè Ba Trại',
    recommendedSize: '1600x2000 WebP',
    mood: 'forest',
    status: 'pending',
  },
  'home.heritage': {
    id: 'home.heritage',
    src: null,
    alt: 'Khu di tích K9, cụm Đền Thượng – Trung – Hạ, Nhà thờ cổ và văn hóa Dao – Mường',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'home.experience': {
    id: 'home.experience',
    src: null,
    alt: 'Ao Vua, trang trại bò sữa, hái chè Ba Trại, tắm lá thuốc người Dao và nghỉ dưỡng',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'pending',
  },
  'home.shop': {
    id: 'home.shop',
    src: null,
    alt: 'Tinh hoa Ba Vì: Bánh sữa, sữa tươi, chè Ba Trại, mật ong và thổ cẩm bản địa',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'pending',
  },
  'home.news': {
    id: 'home.news',
    src: null,
    alt: 'Ba Vì News — Câu chuyện mùa săn mây, di sản và phát triển du lịch xanh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'pending',
  },
};

/**
 * Resolves a path relative to `public/` using Vite's `BASE_URL` (`/BaVi-Travel/`).
 */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

/**
 * Safely resolves an optional relative media path while blocking external hotlinks.
 */
export function resolveAssetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  const trimmed = path.trim();
  if (!trimmed) return undefined;
  if (/^(https?:)?\/\//i.test(trimmed) || /^javascript:/i.test(trimmed)) {
    return undefined;
  }
  return asset(trimmed);
}
