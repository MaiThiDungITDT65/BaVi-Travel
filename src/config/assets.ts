import type { DestinationId } from '../types';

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
  'explore.hero': {
    id: 'explore.hero',
    src: null,
    alt: 'Khám phá Ba Vì — Rừng đại ngàn, suối núi Tản, mái đền cổ kính và bản làng bình dị',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D01': {
    id: 'destination.D01',
    src: null,
    alt: 'Vườn quốc gia Ba Vì — Cung đường xuyên rừng, rừng thông hoặc biển mây trên đỉnh núi',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D02': {
    id: 'destination.D02',
    src: null,
    alt: 'Rừng thông cốt 400 m — Không gian rừng thông xanh mát và khu vực dã ngoại',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D03': {
    id: 'destination.D03',
    src: null,
    alt: 'Rừng hoa dã quỳ Ba Vì — Sắc vàng mùa thu rực rỡ dưới tán rừng đại ngàn',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D04': {
    id: 'destination.D04',
    src: null,
    alt: 'Nhà thờ cổ Ba Vì — Những bức tường đá phủ rêu phong giữa rừng cây',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'destination.D05': {
    id: 'destination.D05',
    src: null,
    alt: 'Thiên Sơn – Suối Ngà — Thác nước đổ xuống hồ giữa không gian núi rừng Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D06': {
    id: 'destination.D06',
    src: null,
    alt: 'Khoang Xanh – Suối Tiên — Thác nước tự nhiên và những dòng suối chảy qua ghềnh đá',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'pending',
  },
  'destination.D07': {
    id: 'destination.D07',
    src: null,
    alt: 'Khu du lịch Ao Vua — Hồ nước, thác nước và không gian vui chơi dưới chân núi Tản Viên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'pending',
  },
  'destination.D08': {
    id: 'destination.D08',
    src: null,
    alt: 'Hồ Suối Hai — Toàn cảnh mặt hồ rộng lớn với những hòn đảo xanh dưới chân núi Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'pending',
  },
  'destination.D09': {
    id: 'destination.D09',
    src: null,
    alt: 'Khu di tích K9 – Đá Chông — Khu nhà sàn và không gian di tích lịch sử giữa rừng cây',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'destination.D10': {
    id: 'destination.D10',
    src: null,
    alt: 'Đền Thượng — Ngôi đền tựa vào núi đá giữa mây trời trên đỉnh Tản Viên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'destination.D11': {
    id: 'destination.D11',
    src: null,
    alt: 'Đền Trung — Kiến trúc đền cổ kính ẩn mình giữa sườn núi và rừng cây Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'destination.D12': {
    id: 'destination.D12',
    src: null,
    alt: 'Đền Hạ — Cổng đền và không gian văn hóa tâm linh dưới chân núi Tản',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'pending',
  },
  'destination.D13': {
    id: 'destination.D13',
    src: null,
    alt: 'Đồi chè Ba Trại — Những luống chè xanh uốn lượn trên triền đồi vào buổi sáng',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'pending',
  },
  'destination.D14': {
    id: 'destination.D14',
    src: null,
    alt: 'Bản Miền – Văn hóa người Dao — Trang phục truyền thống, vườn dược liệu và thuốc Nam',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'pending',
  },
  'destination.D15': {
    id: 'destination.D15',
    src: null,
    alt: 'Trang trại bò sữa Ba Vì — Hoạt động tham quan trang trại và trải nghiệm nông nghiệp',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'pending',
  },
  'destination.D16': {
    id: 'destination.D16',
    src: null,
    alt: 'Nông trại trải nghiệm Ba Vì — Hoạt động giáo dục ngoài trời và nông nghiệp sinh thái',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'pending',
  },
  'destination.D17': {
    id: 'destination.D17',
    src: null,
    alt: 'Khu cắm trại Ba Vì — Dựng lều dưới tán rừng và sinh hoạt dã ngoại ngoài trời',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'pending',
  },
  'destination.D18': {
    id: 'destination.D18',
    src: null,
    alt: 'Cơ sở tắm lá thuốc người Dao — Bồn tắm gỗ với thảo dược truyền thống bản địa',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'pending',
  },
  'destination.D19': {
    id: 'destination.D19',
    src: null,
    alt: 'Cơ sở giới thiệu đặc sản Ba Vì — Không gian trải nghiệm và giới thiệu sản vật địa phương',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'pending',
  },
  'destination.D20': {
    id: 'destination.D20',
    src: null,
    alt: 'Khu nghỉ dưỡng, homestay và villa sinh thái giữa vùng đồi núi Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'pending',
  },
  'news.hero': {
    id: 'news.hero',
    src: null,
    alt: 'Ba Vì News — Tạp chí câu chuyện thiên nhiên, di sản và cộng đồng miền núi Tản',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'news',
    status: 'pending',
  },
  'news.bai-1.cover': {
    id: 'news.bai-1.cover',
    src: null,
    alt: 'Toàn cảnh biển mây trắng bao phủ núi rừng Ba Vì lúc bình minh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'pending',
  },
  'news.bai-1.img-1': {
    id: 'news.bai-1.img-1',
    src: null,
    alt: 'Toàn cảnh biển mây trắng bao phủ núi rừng Ba Vì lúc bình minh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'pending',
  },
  'news.bai-1.img-2': {
    id: 'news.bai-1.img-2',
    src: null,
    alt: 'Du khách ghi lại khoảnh khắc bình minh trên đỉnh núi Tản Viên',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-1.img-3': {
    id: 'news.bai-1.img-3',
    src: null,
    alt: 'Dòng phương tiện nối dài trên đường lên Vườn quốc gia Ba Vì mùa săn mây',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-1.img-4': {
    id: 'news.bai-1.img-4',
    src: null,
    alt: 'Những tầng mây trắng đan xen cùng màu xanh của núi rừng Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'pending',
  },
  'news.bai-2.cover': {
    id: 'news.bai-2.cover',
    src: null,
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao trong định hướng phát triển du lịch xanh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-2.img-1': {
    id: 'news.bai-2.img-1',
    src: null,
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-2.img-2': {
    id: 'news.bai-2.img-2',
    src: null,
    alt: 'Du khách trải nghiệm hái chè cùng người dân địa phương Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'tea',
    status: 'pending',
  },
  'news.bai-3.cover': {
    id: 'news.bai-3.cover',
    src: null,
    alt: 'Toàn cảnh Trường THCS Tản Đà mang dáng hình du thuyền dưới chân núi Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'lake',
    status: 'pending',
  },
  'news.bai-3.img-1': {
    id: 'news.bai-3.img-1',
    src: null,
    alt: 'Toàn cảnh Trường THCS Tản Đà nhìn từ trên cao',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'lake',
    status: 'pending',
  },
  'news.bai-3.img-2': {
    id: 'news.bai-3.img-2',
    src: null,
    alt: 'Hệ thống cầu thang ngoài trời kết nối các khối nhà Trường THCS Tản Đà',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'pending',
  },
  'news.bai-3.img-3': {
    id: 'news.bai-3.img-3',
    src: null,
    alt: 'Không gian thư viện và phòng học chức năng của Trường THCS Tản Đà',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'pending',
  },
  'news.bai-4.cover': {
    id: 'news.bai-4.cover',
    src: null,
    alt: 'Toàn cảnh dãy núi Ba Vì nhìn từ trên cao — Không gian phát triển mới phía Tây Thủ đô',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-4.img-1': {
    id: 'news.bai-4.img-1',
    src: null,
    alt: 'Toàn cảnh dãy núi Ba Vì nhìn từ trên cao',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-4.img-2': {
    id: 'news.bai-4.img-2',
    src: null,
    alt: 'Cung đường xuyên rừng tại Vườn quốc gia Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'news.bai-4.img-3': {
    id: 'news.bai-4.img-3',
    src: null,
    alt: 'Du khách tìm hiểu nghề thuốc Nam truyền thống của đồng bào Dao tại Bản Miền',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'pending',
  },
  'news.bai-4.video': {
    id: 'news.bai-4.video',
    src: null,
    videoSrc: null,
    posterSrc: null,
    alt: 'Phim tài liệu Ba Vì - Không gian phát triển mới của Thủ đô',
    recommendedSize: 'Video MP4 H.264 1920x1080 + Poster WebP 1600x900',
    mood: 'news',
    status: 'pending',
  },
  'news.bai-5.cover': {
    id: 'news.bai-5.cover',
    src: null,
    alt: 'Toàn cảnh lễ dâng hương tưởng niệm Đức Thánh Tản Viên Sơn tại di tích Đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'pending',
  },
  'news.bai-5.img-1': {
    id: 'news.bai-5.img-1',
    src: null,
    alt: 'Toàn cảnh lễ dâng hương tại di tích đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'pending',
  },
  'news.bai-5.img-2': {
    id: 'news.bai-5.img-2',
    src: null,
    alt: 'Đoàn rước kiệu lên đền Thượng giữa núi rừng Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'pending',
  },
  'news.bai-5.img-3': {
    id: 'news.bai-5.img-3',
    src: null,
    alt: 'Người dân và du khách thành kính dâng hương tại đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'pending',
  },
  'journey.hero': {
    id: 'journey.hero',
    src: null,
    alt: 'Hành trình Ba Vì — Thiết kế chuyến đi cá nhân hóa giữa thiên nhiên, di sản và cộng đồng',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'pending',
  },
  'journey.map.placeholder': {
    id: 'journey.map.placeholder',
    src: null,
    alt: 'Bản đồ minh họa tuyến hành trình Ba Vì (chờ tọa độ xác thực từ khách hàng)',
    recommendedSize: '1600x1000 WebP (16:10)',
    mood: 'tea',
    status: 'pending',
  },
};

/** Returns the centralized asset slot for a canonical destination ID D01–D20. */
export function getDestinationAssetSlot(id: DestinationId): AssetSlot {
  return ASSET_REGISTRY[`destination.${id}`] ?? ASSET_REGISTRY['explore.hero'];
}

/** Returns the centralized asset slot for Ba Vì News covers, inline figures, or documentary video. */
export function getArticleAssetSlot(slotId?: string): AssetSlot {
  if (!slotId) return ASSET_REGISTRY['home.news'];
  return ASSET_REGISTRY[slotId] ?? ASSET_REGISTRY['home.news'];
}

/** Returns the centralized asset slot for Journey hero, map placeholder, or reused destination cover. */
export function getJourneyAssetSlot(slotId?: string): AssetSlot {
  if (!slotId) return ASSET_REGISTRY['journey.hero'];
  return ASSET_REGISTRY[slotId] ?? ASSET_REGISTRY['journey.hero'];
}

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
