import type { DestinationId, StampId } from '../types';

export type MediaMood = 'forest' | 'heritage' | 'tea' | 'lake' | 'craft' | 'news';

export type AssetAttribution = {
  credit: string;
  sourceUrl: string;
} & (
  { license: string; licenseUrl: string } |
  { rightsStatus: 'rights-pending' }
);

export interface AssetSlot {
  id: string;
  src: string | null;
  videoSrc?: string | null;
  posterSrc?: string | null;
  imageSize?: { width: number; height: number };
  caption?: string;
  attribution?: AssetAttribution;
  alt: string;
  recommendedSize: string;
  mood: MediaMood;
  status: 'pending' | 'ready';
}

const MUONG_WEAVING_PHOTO = 'assets/images/shop/tho-cam-nguoi-muong-01.jpg';
const MINH_HONG_CLIENT_PHOTO = 'assets/images/shop/mien-dong-minh-hong-01.jpg';

export const BAI_3_LIBRARY_PHOTO = {
  src: 'assets/images/news/bai-3-img-3.jpg',
  imageSize: { width: 1200, height: 800 },
  alt: 'Học sinh đọc sách tại thư viện Trường THCS Tản Đà',
  caption: 'Học sinh đọc sách tại thư viện Trường THCS Tản Đà.',
  attribution: {
    credit: 'Giang Huy - Thanh Hằng / VnExpress',
    sourceUrl: 'https://vnexpress.net/truong-cong-lap-nhu-du-thuyen-5-sao-duoi-chan-nui-ba-vi-5143958.html',
    rightsStatus: 'rights-pending',
  },
} as const;

const MINH_HONG_REPORTAGE: AssetAttribution = {
  credit: 'Khánh Long / Báo ảnh Việt Nam - TTXVN',
  sourceUrl: 'https://vietnam.vnanet.vn/vietnamese/tin-tuc/mien-dong-minh-hong-135731.html',
  rightsStatus: 'rights-pending',
};

export const BAI_4_SUNSET_PHOTO = {
  src: 'assets/images/news/bai-4-img-1.jpg',
  imageSize: { width: 1280, height: 853 },
  alt: 'Đỉnh Ba Vì trong hoàng hôn nhìn từ Đông Anh, Hà Nội',
  caption: 'Đỉnh Ba Vì trong hoàng hôn, nhìn từ Đông Anh, Hà Nội (ảnh tư liệu 16/11/2021).',
  attribution: {
    credit: 'NKSTTSSHNVN / Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mount_Bavi_in_sunset.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
} as const;

/** Approved client brand logo assets (original colors & proportions preserved). */
export const BRAND_LOGOS = {
  headerLight: 'assets/branding/bavi-logo-header-light-bg.webp',
  headerDark: 'assets/branding/bavi-logo-header-dark-bg.webp',
  full: 'assets/branding/bavi-logo-full.webp',
  icon: 'assets/branding/bavi-icon.webp',
} as const;

/** Approved Cloudflare R2 public bucket origin for full-HD project videos. */
export const APPROVED_R2_ORIGIN = 'https://pub-022fdc4e95414fadbf4b7bf56792b09f.r2.dev';

/**
 * Legacy compatibility surface used by Foundation layout & Home Hero.
 * Relative paths resolve against Vite `BASE_URL` (`/BaVi-Travel/`).
 * Only relative `public/` paths and the approved `APPROVED_R2_ORIGIN` bucket are allowed;
 * arbitrary external hotlinks remain blocked.
 */
export const media = {
  heroVideo: `${APPROVED_R2_ORIGIN}/bavi-hero-tvc.mp4` as string | null,
  heroPoster: 'assets/images/news/bai-2-img-1.jpg' as string | null,
  logo: BRAND_LOGOS.headerLight as string | null,
};

/**
 * Centralized asset registry for all visual slots.
 * Client-approved photographs from Phase 08.6.1 are marked `status: 'ready'`.
 * Pending media (logo, TVC video, documentary video, unconfirmed locations) stay `null`
 * with editorial fallbacks until supplied by the client.
 */
export const ASSET_REGISTRY: Record<string, AssetSlot> = {
  'brand.logo': {
    id: 'brand.logo',
    src: BRAND_LOGOS.headerLight,
    alt: 'Logo chính thức Ba Vì - Sắc xanh nối miền di sản',
    recommendedSize: 'WebP trong suốt (cao 44–48px desktop, 36–40px mobile)',
    mood: 'forest',
    status: 'ready',
  },
  'brand.logo.dark': {
    id: 'brand.logo.dark',
    src: BRAND_LOGOS.headerDark,
    alt: 'Logo Ba Vì phiên bản dành cho nền tối',
    recommendedSize: 'WebP trong suốt viền kem mảnh',
    mood: 'forest',
    status: 'ready',
  },
  'brand.logo.full': {
    id: 'brand.logo.full',
    src: BRAND_LOGOS.full,
    alt: 'Logo Ba Vì đầy đủ bố cục và slogan',
    recommendedSize: 'WebP nền sáng',
    mood: 'forest',
    status: 'ready',
  },
  'brand.icon': {
    id: 'brand.icon',
    src: BRAND_LOGOS.icon,
    alt: 'Biểu tượng Ba Vì Travel (favicon)',
    recommendedSize: 'WebP vuông',
    mood: 'forest',
    status: 'ready',
  },
  'passport.stamp.P01': {
    id: 'passport.stamp.P01',
    src: 'assets/images/passport/stamps/p01.svg',
    alt: 'Dấu mộc P01 - Đại ngàn xanh (Vườn quốc gia Ba Vì)',
    recommendedSize: 'SVG 400x400',
    mood: 'forest',
    status: 'ready',
  },
  'passport.stamp.P02': {
    id: 'passport.stamp.P02',
    src: 'assets/images/passport/stamps/p02.svg',
    alt: 'Dấu mộc P02 - Dòng suối xanh (Khoang Xanh - Suối Tiên)',
    recommendedSize: 'SVG 400x400',
    mood: 'lake',
    status: 'ready',
  },
  'passport.stamp.P03': {
    id: 'passport.stamp.P03',
    src: 'assets/images/passport/stamps/p03.svg',
    alt: 'Dấu mộc P03 - Huyền tích Ao Vua (Khu du lịch Ao Vua)',
    recommendedSize: 'SVG 400x400',
    mood: 'lake',
    status: 'ready',
  },
  'passport.stamp.P04': {
    id: 'passport.stamp.P04',
    src: 'assets/images/passport/stamps/p04.svg',
    alt: 'Dấu mộc P04 - Sơn thủy hữu tình (Thiên Sơn - Suối Ngà)',
    recommendedSize: 'SVG 400x400',
    mood: 'forest',
    status: 'ready',
  },
  'passport.stamp.P05': {
    id: 'passport.stamp.P05',
    src: 'assets/images/passport/stamps/p05.svg',
    alt: 'Dấu mộc P05 - Dấu ấn lịch sử (Khu di tích K9 - Đá Chông)',
    recommendedSize: 'SVG 400x400',
    mood: 'heritage',
    status: 'ready',
  },
  'passport.stamp.P06': {
    id: 'passport.stamp.P06',
    src: 'assets/images/passport/stamps/p06.svg',
    alt: 'Dấu mộc P06 - Đỉnh thiêng Tản Viên (Đền Thượng)',
    recommendedSize: 'SVG 400x400',
    mood: 'heritage',
    status: 'ready',
  },
  'passport.stamp.P07': {
    id: 'passport.stamp.P07',
    src: 'assets/images/passport/stamps/p07.svg',
    alt: 'Dấu mộc P07 - Linh thiêng núi Tản (Đền Trung)',
    recommendedSize: 'SVG 400x400',
    mood: 'heritage',
    status: 'ready',
  },
  'passport.stamp.P08': {
    id: 'passport.stamp.P08',
    src: 'assets/images/passport/stamps/p08.svg',
    alt: 'Dấu mộc P08 - Về miền huyền tích (Đền Hạ)',
    recommendedSize: 'SVG 400x400',
    mood: 'heritage',
    status: 'ready',
  },
  'passport.stamp.P09': {
    id: 'passport.stamp.P09',
    src: 'assets/images/passport/stamps/p09.svg',
    alt: 'Dấu mộc P09 - Bình yên mặt hồ (Hồ Suối Hai)',
    recommendedSize: 'SVG 400x400',
    mood: 'lake',
    status: 'ready',
  },
  'passport.stamp.P10': {
    id: 'passport.stamp.P10',
    src: 'assets/images/passport/stamps/p10.svg',
    alt: 'Dấu mộc P10 - Hương chè xứ Đoài (Đồi chè Ba Trại)',
    recommendedSize: 'SVG 400x400',
    mood: 'tea',
    status: 'ready',
  },
  'passport.stamp.P11': {
    id: 'passport.stamp.P11',
    src: 'assets/images/passport/stamps/p11.svg',
    alt: 'Dấu mộc P11 - Vị ngọt Ba Vì (Trang trại bò sữa)',
    recommendedSize: 'SVG 400x400',
    mood: 'craft',
    status: 'ready',
  },
  'passport.stamp.P12': {
    id: 'passport.stamp.P12',
    src: 'assets/images/passport/stamps/p12.svg',
    alt: 'Dấu mộc P12 - Tri thức đại ngàn (Bản Miền)',
    recommendedSize: 'SVG 400x400',
    mood: 'craft',
    status: 'ready',
  },
  'home.hero': {
    id: 'home.hero',
    src: media.heroPoster,
    videoSrc: media.heroVideo,
    posterSrc: media.heroPoster,
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao',
    recommendedSize: 'Video MP4 H.264 1920x1080 (Cloudflare R2) + Poster JPG',
    mood: 'forest',
    status: 'ready',
  },
  'home.intro': {
    id: 'home.intro',
    src: 'assets/images/news/bai-1-img-1.jpg',
    alt: 'Biển mây và bình minh trên dãy núi Tản Viên, Ba Vì',
    recommendedSize: '1600x2000 WebP (4:5)',
    mood: 'tea',
    status: 'ready',
  },
  'home.tourism-map': {
    id: 'home.tourism-map',
    src: 'assets/images/home/bavi-tourism-map.webp',
    imageSize: { width: 1402, height: 1122 },
    alt: 'Bản đồ du lịch Ba Vì minh họa bằng AI: Sông Đà, Hồ Suối Hai, Đồi chè Ba Trại, Nhà thờ cổ, Rừng thông, Đỉnh Tản Viên, Đền Thượng và Vườn quốc gia Ba Vì. Không dùng để chỉ đường.',
    recommendedSize: '1402x1122 WebP',
    mood: 'forest',
    status: 'ready',
  },
  'home.nature': {
    id: 'home.nature',
    src: 'assets/images/destinations/thien-son-suoi-nga.webp',
    alt: 'Thiên Sơn - Suối Ngà giữa không gian thiên nhiên và thác nước Ba Vì',
    recommendedSize: '1600x2000 WebP',
    mood: 'forest',
    status: 'ready',
  },
  'home.heritage': {
    id: 'home.heritage',
    src: 'assets/images/destinations/den-thuong-02.jpg',
    alt: 'Đền Thượng - Di sản văn hóa tâm linh tựa núi Tản Viên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'home.experience': {
    id: 'home.experience',
    src: 'assets/images/destinations/ao-vua.webp',
    alt: 'Khu du lịch Ao Vua - Trải nghiệm vui chơi và nghỉ dưỡng dưới chân núi Tản',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'ready',
  },
  'home.shop': {
    id: 'home.shop',
    src: 'assets/images/shop/banh-sua-ba-vi.webp',
    alt: 'Tinh hoa Ba Vì - Bánh sữa và đặc sản địa phương',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'ready',
  },
  'home.news': {
    id: 'home.news',
    src: 'assets/images/news/bai-1-img-1.jpg',
    alt: 'Ba Vì News - Câu chuyện mùa săn mây, di sản và phát triển du lịch xanh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'ready',
  },
  'explore.hero': {
    id: 'explore.hero',
    src: 'assets/images/destinations/vuon-quoc-gia-ba-vi.webp',
    alt: 'Khám phá Ba Vì - Biển mây và rừng đại ngàn trên đỉnh núi Ba Vì',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'explore.muong-culture': {
    id: 'explore.muong-culture',
    src: MUONG_WEAVING_PHOTO,
    alt: 'Người Mường dệt thổ cẩm bên khung cửi',
    recommendedSize: '1024x768 (4:3)',
    mood: 'craft',
    status: 'ready',
  },
  'destination.D01': {
    id: 'destination.D01',
    src: 'assets/images/destinations/vuon-quoc-gia-ba-vi.webp',
    alt: 'Vườn quốc gia Ba Vì - Biển mây và cánh rừng đại ngàn trên đỉnh núi',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'ready',
  },
  'destination.D02': {
    id: 'destination.D02',
    src: 'assets/images/destinations/rung-thong-cot-400m.jpg',
    alt: 'Rừng thông cốt 400 m - Không gian rừng thông xanh mát tại Vườn quốc gia Ba Vì (Nguồn: Cùng Phượt)',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'ready',
  },
  'destination.D03': {
    id: 'destination.D03',
    src: 'assets/images/destinations/rung-hoa-da-quy.jpg',
    alt: 'Rừng hoa dã quỳ Ba Vì - Sắc vàng mùa thu rực rỡ dọc lối đi (Nguồn: Vườn quốc gia Ba Vì)',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'ready',
  },
  'destination.D04': {
    id: 'destination.D04',
    src: 'assets/images/destinations/nha-tho-co.jpg',
    alt: 'Nhà thờ cổ Ba Vì - Những bức tường đá phủ rêu phong giữa rừng cây',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'destination.D05': {
    id: 'destination.D05',
    src: 'assets/images/destinations/thien-son-suoi-nga.webp',
    alt: 'Thiên Sơn - Suối Ngà - Thác nước đổ xuống hồ giữa không gian núi rừng Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'ready',
  },
  'destination.D06': {
    id: 'destination.D06',
    src: 'assets/images/destinations/khoang-xanh-suoi-tien.webp',
    alt: 'Khoang Xanh - Suối Tiên - Thác nước tự nhiên và dòng suối chảy qua ghềnh đá',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'ready',
  },
  'destination.D07': {
    id: 'destination.D07',
    src: 'assets/images/destinations/ao-vua.webp',
    alt: 'Khu du lịch Ao Vua - Hồ nước, thác nước và không gian vui chơi dưới chân núi Tản Viên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'ready',
  },
  'destination.D08': {
    id: 'destination.D08',
    src: 'assets/images/destinations/ho-suoi-hai.jpg',
    alt: 'Hồ Suối Hai - Toàn cảnh mặt hồ rộng lớn với những hòn đảo xanh dưới chân núi Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'ready',
  },
  'destination.D09': {
    id: 'destination.D09',
    src: 'assets/images/destinations/k9-da-chong.webp',
    alt: 'Khu di tích K9 - Đá Chông - Không gian di tích lịch sử giữa rừng cây xanh mát',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'destination.D10': {
    id: 'destination.D10',
    src: 'assets/images/destinations/den-thuong.jpg',
    alt: 'Cổng đền Thượng giữa rừng trên núi Tản Viên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'destination.D11': {
    id: 'destination.D11',
    src: 'assets/images/destinations/den-trung.jpg',
    alt: 'Đền Trung - Kiến trúc đền cổ kính ẩn mình giữa sườn núi và rừng cây Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'destination.D12': {
    id: 'destination.D12',
    src: 'assets/images/destinations/den-ha.webp',
    alt: 'Sân và điện thờ tại Đền Hạ dưới chân núi Tản',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'heritage',
    status: 'ready',
  },
  'destination.D13': {
    id: 'destination.D13',
    src: 'assets/images/destinations/doi-che-ba-trai.jpg',
    alt: 'Đồi chè Ba Trại - Những luống chè xanh uốn lượn trên triền đồi',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'ready',
  },
  'destination.D14': {
    id: 'destination.D14',
    src: 'assets/images/destinations/ban-mien.jpg',
    alt: 'Bản Miền - Không gian văn hóa cộng đồng người Dao dưới chân núi Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'ready',
  },
  'destination.D15': {
    id: 'destination.D15',
    src: 'assets/images/destinations/trang-trai-bo-sua.jpg',
    alt: 'Đàn bò trên đồng cỏ tại trang trại bò sữa Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'ready',
  },
  'destination.D16': {
    id: 'destination.D16',
    src: 'assets/images/destinations/nong-trai-trai-nghiem.webp',
    alt: 'Hoạt động trải nghiệm bắt cá tại nông trại tham khảo ở Ba Vì (Nguồn: Kim Thoa / Người Đưa Tin)',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'tea',
    status: 'ready',
  },
  'destination.D17': {
    id: 'destination.D17',
    src: 'assets/images/destinations/cam-trai-da-ngoai.jpg',
    alt: 'Khu cắm trại và dã ngoại Ba Vì - Dựng lều và sinh hoạt ngoài trời giữa thiên nhiên',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'forest',
    status: 'ready',
  },
  'destination.D18': {
    id: 'destination.D18',
    src: 'assets/images/destinations/tam-la-thuoc-nguoi-dao.jpg',
    alt: 'Đồng bào Dao và bản sắc văn hóa gắn với trải nghiệm tắm lá thuốc cổ truyền',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'ready',
  },
  'destination.D19': {
    id: 'destination.D19',
    src: 'assets/images/destinations/co-so-gioi-thieu-dac-san.jpg',
    alt: 'Trưng bày sản phẩm đặc sản Ba Vì tại sự kiện OCOP (Nguồn: COBOVAMILK / Cổng TTĐT xã Suối Hai)',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'craft',
    status: 'ready',
  },
  'destination.D20': {
    id: 'destination.D20',
    src: 'assets/images/destinations/resort-sinh-thai.webp',
    alt: 'Khu nghỉ dưỡng, homestay và villa sinh thái giữa vùng đồi núi Ba Vì',
    recommendedSize: '1600x1200 WebP (4:3)',
    mood: 'lake',
    status: 'ready',
  },
  'news.hero': {
    id: 'news.hero',
    src: 'assets/images/news/bai-1-img-4.png',
    alt: 'Ba Vì News - Những tầng mây trắng đan xen cùng màu xanh núi rừng miền núi Tản',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'news',
    status: 'ready',
  },
  'news.bai-1.cover': {
    id: 'news.bai-1.cover',
    src: 'assets/images/news/bai-1-img-1.jpg',
    imageSize: { width: 1920, height: 1081 },
    alt: 'Toàn cảnh biển mây trắng bao phủ núi rừng Ba Vì lúc bình minh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'ready',
  },
  'news.bai-1.img-1': {
    id: 'news.bai-1.img-1',
    src: 'assets/images/news/bai-1-img-1.jpg',
    imageSize: { width: 1920, height: 1081 },
    alt: 'Toàn cảnh biển mây trắng bao phủ núi rừng Ba Vì lúc bình minh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'ready',
  },
  'news.bai-1.img-2': {
    id: 'news.bai-1.img-2',
    src: 'assets/images/news/bai-1-img-2.png',
    imageSize: { width: 2000, height: 1250 },
    alt: 'Du khách ghi hình khung cảnh thung lũng mờ sương (Nguồn ảnh: VTV Times)',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-1.img-3': {
    id: 'news.bai-1.img-3',
    src: 'assets/images/news/bai-1-img-3.jpg',
    imageSize: { width: 1200, height: 630 },
    alt: 'Dòng phương tiện nối dài trên đường lên Vườn quốc gia Ba Vì mùa săn mây',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-1.img-4': {
    id: 'news.bai-1.img-4',
    src: 'assets/images/news/bai-1-img-4.png',
    imageSize: { width: 720, height: 530 },
    alt: 'Những tầng mây trắng đan xen cùng màu xanh của núi rừng Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'news',
    status: 'ready',
  },
  'news.bai-2.cover': {
    id: 'news.bai-2.cover',
    src: 'assets/images/news/bai-2-img-1.jpg',
    imageSize: { width: 1920, height: 1078 },
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao trong định hướng phát triển du lịch xanh',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-2.img-1': {
    id: 'news.bai-2.img-1',
    src: 'assets/images/news/bai-2-img-1.jpg',
    imageSize: { width: 1920, height: 1078 },
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-2.img-2': {
    id: 'news.bai-2.img-2',
    src: 'assets/images/news/bai-2-img-2.jpg',
    imageSize: { width: 660, height: 440 },
    alt: 'Du khách trải nghiệm hái chè cùng người dân địa phương Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'tea',
    status: 'ready',
  },
  'news.bai-3.cover': {
    id: 'news.bai-3.cover',
    src: 'assets/images/news/bai-3-img-1.jpg',
    imageSize: { width: 740, height: 417 },
    alt: 'Toàn cảnh Trường THCS Tản Đà mang dáng hình du thuyền dưới chân núi Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'lake',
    status: 'ready',
  },
  'news.bai-3.img-1': {
    id: 'news.bai-3.img-1',
    src: 'assets/images/news/bai-3-img-1.jpg',
    imageSize: { width: 740, height: 417 },
    alt: 'Toàn cảnh Trường THCS Tản Đà nhìn từ trên cao',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'lake',
    status: 'ready',
  },
  'news.bai-3.img-2': {
    id: 'news.bai-3.img-2',
    src: 'assets/images/news/bai-3-img-2.jpg',
    imageSize: { width: 740, height: 444 },
    alt: 'Hệ thống cầu thang ngoài trời kết nối các khối nhà Trường THCS Tản Đà',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'ready',
  },
  'news.bai-3.img-3': {
    id: 'news.bai-3.img-3',
    ...BAI_3_LIBRARY_PHOTO,
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'ready',
  },
  'news.bai-4.cover': {
    id: 'news.bai-4.cover',
    ...BAI_4_SUNSET_PHOTO,
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-4.img-1': {
    id: 'news.bai-4.img-1',
    ...BAI_4_SUNSET_PHOTO,
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-4.img-2': {
    id: 'news.bai-4.img-2',
    src: 'assets/images/news/bai-4-img-2.jpg',
    imageSize: { width: 960, height: 512 },
    alt: 'Cung đường xuyên rừng tại Vườn quốc gia Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'news.bai-4.img-3': {
    id: 'news.bai-4.img-3',
    src: 'assets/images/news/bai-4-img-3.jpg',
    imageSize: { width: 2048, height: 1399 },
    alt: 'Du khách tìm hiểu nghề thuốc Nam truyền thống của đồng bào Dao tại Bản Miền',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'craft',
    status: 'ready',
  },
  'news.bai-4.video': {
    id: 'news.bai-4.video',
    src: 'assets/images/news/bai-4-img-1.jpg',
    videoSrc: `${APPROVED_R2_ORIGIN}/bavi-flycam.mp4`,
    posterSrc: 'assets/images/news/bai-4-img-1.jpg',
    alt: 'Huyện Ba Vì qua góc nhìn flycam',
    recommendedSize: 'Video MP4 H.264 1920x1080 (Cloudflare R2) + Poster JPG',
    mood: 'news',
    status: 'ready',
  },
  'news.bai-5.cover': {
    id: 'news.bai-5.cover',
    src: 'assets/images/news/bai-5-img-1.jpg',
    imageSize: { width: 900, height: 600 },
    alt: 'Ảnh tư liệu năm 2015 tại cổng đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'ready',
  },
  'news.bai-5.img-1': {
    id: 'news.bai-5.img-1',
    src: 'assets/images/news/bai-5-img-1.jpg',
    imageSize: { width: 900, height: 600 },
    alt: 'Ảnh tư liệu năm 2015 tại cổng đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'ready',
  },
  'news.bai-5.img-2': {
    id: 'news.bai-5.img-2',
    src: 'assets/images/news/bai-5-img-2.jpg',
    imageSize: { width: 2000, height: 1320 },
    alt: 'Đoàn rước kiệu lên đền Thượng giữa núi rừng Ba Vì',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'ready',
  },
  'news.bai-5.img-3': {
    id: 'news.bai-5.img-3',
    src: 'assets/images/news/bai-5-img-3.jpg',
    imageSize: { width: 1200, height: 900 },
    alt: 'Người dân và du khách thành kính dâng hương tại đền Thượng',
    recommendedSize: '1600x900 WebP (16:9)',
    mood: 'heritage',
    status: 'ready',
  },
  'passport.hero': {
    id: 'passport.hero',
    src: 'assets/images/destinations/rung-hoa-da-quy.jpg',
    alt: 'Dấu chân Ba Vì - Con đường rừng hoa dã quỳ vàng rực hướng về đỉnh núi Tản',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'games.hero': {
    id: 'games.hero',
    src: 'assets/images/destinations/ho-suoi-hai.jpg',
    alt: 'Trò chơi Ba Vì - Toàn cảnh Hồ Suối Hai soi bóng dãy núi Tản Viên',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'lake',
    status: 'ready',
  },
  'lucky-tree.hero': {
    id: 'lucky-tree.hero',
    src: 'assets/images/news/bai-1-img-1.jpg',
    alt: 'Hái lộc Ba Vì - Biển mây bình minh trên tán rừng đại ngàn Ba Vì',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'rewards.hero': {
    id: 'rewards.hero',
    src: 'assets/images/destinations/ban-mien.jpg',
    alt: 'Xu xanh & Đổi thưởng - Không khí sinh hoạt cộng đồng và văn hóa bản địa Ba Vì',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'heritage',
    status: 'ready',
  },
  'journey.hero': {
    id: 'journey.hero',
    src: 'assets/images/news/bai-4-img-2.jpg',
    alt: 'Hành trình Ba Vì - Cung đường uốn lượn xuyên rừng Vườn quốc gia Ba Vì',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'forest',
    status: 'ready',
  },
  'journey.map.placeholder': {
    id: 'journey.map.placeholder',
    src: null,
    alt: 'Bản đồ minh họa tuyến hành trình Ba Vì (chờ tọa độ xác thực từ khách hàng)',
    recommendedSize: '1600x1000 WebP (16:10)',
    mood: 'tea',
    status: 'pending',
  },
  'shop.hero': {
    id: 'shop.hero',
    src: 'assets/images/destinations/hai-che-thuong-tra.jpg',
    alt: 'Tinh hoa Ba Vì - Người dân thu hái chè trên triền đồi Ba Vì',
    recommendedSize: '2560x1440 WebP (16:9)',
    mood: 'tea',
    status: 'ready',
  },
  'shop.specialty.banh-sua': {
    id: 'shop.specialty.banh-sua',
    src: 'assets/images/shop/banh-sua-ba-vi.webp',
    alt: 'Bánh sữa Ba Vì - Đặc sản sữa bò tươi truyền thống',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.sua-tuoi': {
    id: 'shop.specialty.sua-tuoi',
    src: 'assets/images/shop/sua-tuoi-ba-vi.jpg',
    alt: 'Sữa tươi thanh trùng và tiệt trùng Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'lake',
    status: 'ready',
  },
  'shop.specialty.che-ba-trai': {
    id: 'shop.specialty.che-ba-trai',
    src: 'assets/images/shop/che-ba-trai-02.webp',
    alt: 'Chè xanh Ba Trại và hoa chè tươi vùng đồi Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'tea',
    status: 'ready',
  },
  'shop.specialty.mat-ong': {
    id: 'shop.specialty.mat-ong',
    src: 'assets/images/shop/mat-ong-ba-vi.webp',
    alt: 'Mật ong hoa rừng và hoa nhãn Tản Viên - Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'forest',
    status: 'ready',
  },
  'shop.specialty.ga-doi': {
    id: 'shop.specialty.ga-doi',
    src: 'assets/images/shop/ga-doi-ba-vi-01.jpg',
    alt: 'Gà đồi Ba Vì - Đặc sản ẩm thực vùng núi Tản',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.da-dieu': {
    id: 'shop.specialty.da-dieu',
    src: 'assets/images/shop/da-dieu-ba-vi.jpg',
    alt: 'Trang trại chăn nuôi đà điểu Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'forest',
    status: 'ready',
  },
  'shop.specialty.khoai-lang-dong-thai': {
    id: 'shop.specialty.khoai-lang-dong-thai',
    src: 'assets/images/shop/khoai-lang-dong-thai.jpg',
    alt: 'Khoai lang Đồng Thái - Nông sản địa phương Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'news',
    status: 'ready',
  },
  'shop.specialty.mien-dong-minh-hong': {
    id: 'shop.specialty.mien-dong-minh-hong',
    src: 'assets/images/shop/mien-dong-minh-hong-bao-bi.jpg',
    alt: 'Bao bì miến dong của HTX Minh Hồng',
    caption: 'Bao bì miến dong của HTX Minh Hồng (ảnh tư liệu 2016–2017).',
    imageSize: { width: 650, height: 433 },
    attribution: MINH_HONG_REPORTAGE,
    recommendedSize: '650x433 (~3:2)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.mien-dong-minh-hong.drying': {
    id: 'shop.specialty.mien-dong-minh-hong.drying',
    src: 'assets/images/shop/mien-dong-minh-hong-phoi.jpg',
    alt: 'Phơi miến tại làng nghề Minh Hồng',
    caption: 'Phơi miến tại làng nghề Minh Hồng (ảnh tư liệu 2016–2017).',
    imageSize: { width: 650, height: 433 },
    attribution: MINH_HONG_REPORTAGE,
    recommendedSize: '650x433 (~3:2)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.mien-dong-minh-hong.client-photo': {
    id: 'shop.specialty.mien-dong-minh-hong.client-photo',
    src: MINH_HONG_CLIENT_PHOTO,
    alt: 'Hai bó miến dong Minh Hồng trên mẹt tre',
    caption: 'Ảnh bó miến từ làng nghề Minh Hồng, Ba Vì. Tư liệu khách hàng cung cấp · Nguồn đối chiếu: Tạp chí Làng nghề Việt.',
    recommendedSize: '480x640 (3:4)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.duoc-lieu': {
    id: 'shop.specialty.duoc-lieu',
    src: 'assets/images/shop/duoc-lieu-ba-vi-01.jpg',
    alt: 'Sản phẩm lá tắm thảo dược truyền thống người Dao Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'forest',
    status: 'ready',
  },
  'shop.specialty.tho-cam-muong': {
    id: 'shop.specialty.tho-cam-muong',
    src: 'assets/images/shop/tho-cam-nguoi-muong-02.jpg',
    alt: 'Vải thổ cẩm dệt tay với hoa văn truyền thống người Mường',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'heritage',
    status: 'ready',
  },
  'shop.specialty.trang-phuc-dao': {
    id: 'shop.specialty.trang-phuc-dao',
    src: 'assets/images/shop/trang-phuc-nguoi-dao-01.jpg',
    alt: 'Trang phục thêu tay truyền thống của cộng đồng người Dao tại Ba Vì',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'heritage',
    status: 'ready',
  },
  'shop.specialty.sua-chua-con-de-sua': {
    id: 'shop.specialty.sua-chua-con-de-sua',
    src: 'assets/images/shop/sua-chua-con-de-sua-chi-vang.png',
    alt: 'Sữa chua hiệu Con Dê Sữa - Công ty CP Sữa Chị Vàng Ba Vì (Nguồn: Bình chọn hàng Việt)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'lake',
    status: 'ready',
  },
  'shop.specialty.caramen-con-bo-vang': {
    id: 'shop.specialty.caramen-con-bo-vang',
    src: 'assets/images/shop/caramen-con-bo-vang.png',
    alt: 'Sữa Caramen Con Bò Vàng Ba Vì hộp 12 cốc (Nguồn: COBOVAMILK)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.con-bo-vang-ocop': {
    id: 'shop.specialty.con-bo-vang-ocop',
    src: 'assets/images/shop/con-bo-vang-ba-vi-ocop.jpg',
    alt: 'Trưng bày đặc sản sữa OCOP Con Bò Vàng Ba Vì tại sự kiện (Nguồn: COBOVAMILK / Cổng TTĐT xã Suối Hai)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'craft',
    status: 'ready',
  },
  'shop.specialty.chuoi-say-deo-thuan-my': {
    id: 'shop.specialty.chuoi-say-deo-thuan-my',
    src: 'assets/images/shop/chuoi-say-deo-thuan-my.jpg',
    alt: 'Chuối sấy dẻo Thuần Mỹ hộp 500g (Nguồn: HTX nông nghiệp Thuần Mỹ)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'tea',
    status: 'ready',
  },
  'shop.specialty.be-nui-ba-vi-green': {
    id: 'shop.specialty.be-nui-ba-vi-green',
    src: 'assets/images/shop/be-nui-ba-vi-green-su-kien.avif',
    alt: 'Gian trưng bày sản phẩm lưu niệm Bé Núi của HTX Ba Vì GREEN (Nguồn: Báo Giáo dục Việt Nam)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'heritage',
    status: 'ready',
  },
  'shop.specialty.che-thanh-thiet-ba-vi': {
    id: 'shop.specialty.che-thanh-thiet-ba-vi',
    src: 'assets/images/shop/che-thanh-thiet-ba-vi.jpg',
    alt: 'Chè ướp hương Thanh Thiết - Ba Vì (Nguồn: hoptacxa.vn)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'tea',
    status: 'ready',
  },
  'shop.specialty.che-thanh-thiet-ba-vi-02': {
    id: 'shop.specialty.che-thanh-thiet-ba-vi-02',
    src: 'assets/images/shop/che-thanh-thiet-ba-vi-02.jpg',
    alt: 'Bao bì và trưng bày chè ướp hương Thanh Thiết - Ba Vì (Nguồn: hoptacxa.vn)',
    recommendedSize: '1200x1200 WebP (1:1)',
    mood: 'tea',
    status: 'ready',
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

/** Returns the centralized asset slot for a canonical passport stamp ID P01–P12. */
export function getPassportStampAssetSlot(stampId: StampId): AssetSlot | undefined {
  return ASSET_REGISTRY[`passport.stamp.${stampId}`];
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

const FULL_FRAME_IMAGE_URLS = new Set([
  MUONG_WEAVING_PHOTO,
  MINH_HONG_CLIENT_PHOTO,
  'assets/images/shop/mien-dong-minh-hong-bao-bi.jpg',
  'assets/images/shop/mien-dong-minh-hong-phoi.jpg',
  BAI_3_LIBRARY_PHOTO.src,
  BAI_4_SUNSET_PHOTO.src,
  'assets/images/destinations/rung-thong-cot-400m.jpg',
  'assets/images/destinations/nong-trai-trai-nghiem.webp',
  'assets/images/destinations/co-so-gioi-thieu-dac-san.jpg',
  'assets/images/news/bai-1-img-2.png',
  'assets/images/news/bai-2-img-2.jpg',
  'assets/images/news/bai-3-img-1.jpg',
  'assets/images/news/bai-3-img-2.jpg',
  'assets/images/news/bai-5-img-3.jpg',
  'assets/images/shop/caramen-con-bo-vang.png',
  'assets/images/shop/con-bo-vang-ba-vi-ocop.jpg',
  'assets/images/shop/ga-doi-ba-vi-02.jpg',
].map(asset));

/** These originals need a full frame to keep attribution or product details visible. */
export function preservesImageFrame(resolvedUrl: string): boolean {
  return FULL_FRAME_IMAGE_URLS.has(resolvedUrl);
}

/**
 * Safely resolves an optional relative media path while blocking external hotlinks.
 */
export function resolveAssetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  const trimmed = path.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith(`${APPROVED_R2_ORIGIN}/`)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.origin === APPROVED_R2_ORIGIN && parsed.pathname.length > 1) {
        return trimmed;
      }
    } catch {
      return undefined;
    }
    return undefined;
  }
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|\\)/i.test(trimmed)) {
    return undefined;
  }
  if (trimmed.startsWith(import.meta.env.BASE_URL)) return trimmed;
  return asset(trimmed);
}
