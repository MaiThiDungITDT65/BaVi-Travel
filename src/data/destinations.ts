import type { MediaMood } from '../config/assets';
import { getDestinationAssetSlot } from '../config/assets';
import { DESTINATION_BY_ID, DESTINATION_REGISTRY, STAMP_REGISTRY } from '../constants';
import type {
  Destination,
  DestinationCategory,
  DestinationId,
  DestinationKind,
  Stamp,
  StampId,
  VndAmount,
} from '../types';
import { resolveEffectiveFeeDestinationIds } from '../utils';

export interface ExploreGalleryEntry {
  id: string;
  label: string;
  caption: string;
  path?: string | null;
  mood: MediaMood;
}

export interface ExploreDestination extends Destination {
  id: DestinationId;
  kind: DestinationKind;
  parent_id?: DestinationId;
  stampId?: StampId;
  tagline: string;
  shortIntro: string;
  storyParagraphs: string[];
  durationLabel: string;
  topicLabel: string;
  ctaLabel: string;
  mood: MediaMood;
  assetSlotId: string;
  galleryItems: ExploreGalleryEntry[];
  highlights: string[];
  needsConfirmation: string[];
  feeNote?: string;
  locationNote: string;
  relatedDestinationIds: DestinationId[];
  editorialFeatured?: boolean;
  requiresPartnerConfirmation?: boolean;
  seasonal?: boolean;
}

export interface ExploreChapter {
  category: DestinationCategory;
  number: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  description: string;
}

export interface CulturalHighlight {
  id: 'muong-cultural-space';
  category: DestinationCategory;
  title: string;
  eyebrow: string;
  description: string;
  highlights: string[];
  mood: MediaMood;
  verificationNote: string;
}

export interface ExploreFilterCriteria {
  query?: string;
  category?: DestinationCategory | 'all';
  kind?: DestinationKind | 'all';
  stampOnly?: boolean;
  savedOnly?: boolean;
  favoriteIds?: readonly DestinationId[];
}

export interface EntranceFeeSummary {
  effectiveEntranceIds: DestinationId[];
  parentCoveredIds: DestinationId[];
  estimatedEntranceTotal: VndAmount;
  hasUnconfirmedEntranceFees: boolean;
}

export const CATEGORY_LABELS: Readonly<Record<DestinationCategory, string>> = {
  nature: 'Thiên nhiên & Cảnh quan',
  heritage: 'Văn hóa & Di sản',
  experience: 'Trải nghiệm & Nghỉ dưỡng',
};

export const KIND_LABELS: Readonly<Record<DestinationKind, string>> = {
  place: 'Điểm tham quan',
  'sub-place': 'Điểm thuộc Vườn quốc gia',
  'service-group': 'Nhóm dịch vụ địa phương',
};

export const EXPLORE_HERO_COPY = {
  eyebrow: 'KHÁM PHÁ BA VÌ',
  title: 'Một miền xanh - Muôn điều khám phá',
  description:
    'Từ những cánh rừng đại ngàn, những dòng suối len lỏi dưới chân núi Tản đến những mái đền cổ kính và bản làng bình dị, Ba Vì mang trong mình vẻ đẹp giao hòa giữa thiên nhiên, di sản và con người. Dù bạn đang tìm kiếm một chuyến phiêu lưu giữa núi rừng, một hành trình tìm về những giá trị văn hóa truyền thống hay một kỳ nghỉ thư thái bên những người thân yêu, Ba Vì luôn có những điều thú vị đang chờ bạn khám phá.',
} as const;

export const EXPLORE_CHAPTERS: readonly ExploreChapter[] = [
  {
    category: 'nature',
    number: '01',
    title: 'Thiên nhiên & Cảnh quan',
    eyebrow: 'CHƯƠNG 01 · THIÊN NHIÊN & CẢNH QUAN',
    subtitle: 'Rừng đại ngàn, thác suối và những triền chè dưới chân núi Tản',
    description:
      'Hành trình chạm vào không khí trong lành của dãy Tản Viên qua các cung đường xuyên rừng thông, thác suối mát lành, mặt hồ Suối Hai và đồi chè xanh xứ Đoài.',
  },
  {
    category: 'heritage',
    number: '02',
    title: 'Văn hóa & Di sản',
    eyebrow: 'CHƯƠNG 02 · VĂN HÓA & DI SẢN',
    subtitle: 'Chạm vào mạch nguồn lịch sử, tín ngưỡng và bản sắc bản địa',
    description:
      'Từ di tích K9 - Đá Chông gắn với Chủ tịch Hồ Chí Minh đến cụm Đền Thượng - Đền Trung - Đền Hạ, Nhà thờ cổ và tri thức dân gian của cộng đồng Dao, Mường.',
  },
  {
    category: 'experience',
    number: '03',
    title: 'Trải nghiệm & Nghỉ dưỡng',
    eyebrow: 'CHƯƠNG 03 · TRẢI NGHIỆM & NGHỈ DƯỠNG',
    subtitle: 'Sống chậm giữa thiên nhiên và đời sống nghề truyền thống Ba Vì',
    description:
      'Kết hợp vui chơi ngoài trời tại Khu du lịch Ao Vua cùng các nhóm dịch vụ trải nghiệm nông nghiệp, tắm lá thuốc người Dao, cắm trại và lưu trú sinh thái.',
  },
] as const;

/**
 * Editorial highlight from DRAFT WEBSITE.docx ("KHÔNG GIAN VĂN HÓA MƯỜNG").
 * Kept distinct from the canonical D01–D20 ID registry until a dedicated venue ID is assigned.
 */
export const MUONG_CULTURAL_HIGHLIGHT: CulturalHighlight = {
  id: 'muong-cultural-space',
  category: 'heritage',
  title: 'Không gian văn hóa Mường',
  eyebrow: 'SẮC MÀU CỘNG ĐỒNG · CHỜ XÁC NHẬN CƠ SỞ CỤ THỂ',
  description:
    'Hòa mình vào nhịp sống của đồng bào Mường qua những nếp nhà sàn, âm thanh cồng chiêng và những phong tục mang đậm bản sắc văn hóa bản địa.',
  highlights: [
    'Tìm hiểu kiến trúc nhà sàn và trang phục truyền thống của người Mường tại Ba Vì.',
    'Không gian sinh hoạt cộng đồng, diễn xướng cồng chiêng và phong tục tập quán bản địa.',
    'Thường kết hợp trong các hành trình trải nghiệm văn hóa địa phương tại Bản Miền hoặc các xã vùng đệm.',
  ],
  mood: 'craft',
  verificationNote:
    'Nội dung giới thiệu thuộc chuyên mục Văn hóa & Di sản; điểm đón tiếp và lịch sinh hoạt chi tiết cần xác nhận theo từng đơn vị cộng đồng cụ thể.',
};

interface DestinationSeed {
  tagline: string;
  shortIntro: string;
  storyParagraphs: string[];
  durationLabel: string;
  topicLabel: string;
  ctaLabel: string;
  mood: MediaMood;
  highlights: string[];
  experiences: string[];
  facilities: string[];
  suitableFor: string[];
  needsConfirmation: string[];
  galleryCaptions: [string, string, string];
  locationNote: string;
  relatedDestinationIds: DestinationId[];
  adultPrice?: VndAmount;
  parkingFee?: VndAmount;
  feeNote?: string;
  season?: string;
  difficulty?: Destination['difficulty'];
  accessibility?: string;
  rainFallback?: string;
  reservationRequired?: boolean;
  requiresPartnerConfirmation?: boolean;
  editorialFeatured?: boolean;
  seasonal?: boolean;
  verificationStatus?: Destination['verification_status'];
}

const DESTINATION_SEEDS: Record<DestinationId, DestinationSeed> = {
  D01: {
    tagline: 'Đại ngàn phía Tây Hà Nội - nơi hội tụ rừng thông, biển mây và mùa dã quỳ',
    shortIntro:
      'Khám phá những cung đường xuyên rừng, săn mây trên đỉnh núi Tản và đắm mình trong sắc vàng rực rỡ của mùa hoa dã quỳ giữa đại ngàn Ba Vì.',
    storyParagraphs: [
      'Nằm trên dãy núi Ba Vì cách trung tâm Hà Nội khoảng 60km về phía Tây, Vườn quốc gia Ba Vì là trục sinh thái quan trọng nhất trong bức tranh du lịch xanh của vùng đất này.',
      'Bên trong khuôn viên Vườn có các điểm tham quan tiêu biểu gồm Rừng thông cốt 400 m (D02), Rừng hoa dã quỳ (D03) và Nhà thờ cổ Ba Vì (D04). Khi tham quan các điểm này trong cùng một lượt vào Vườn, hệ thống dự toán chỉ tính vé vào cổng một lần tại D01 để tránh tính trùng chi phí.',
    ],
    durationLabel: '3–5 giờ',
    topicLabel: 'Thiên nhiên',
    ctaLabel: 'Khám phá ngay',
    mood: 'forest',
    highlights: [
      'Cung đường uốn lượn dưới tán rừng tự nhiên với không khí mát mẻ quanh năm.',
      'Điểm săn mây, đón bình minh và chiêm ngưỡng toàn cảnh vùng bán sơn địa từ trên cao.',
      'Kết nối trực tiếp tới Rừng thông cốt 400 m, Rừng hoa dã quỳ và Nhà thờ cổ trong cùng lượt vào Vườn.',
    ],
    experiences: [
      'Đi bộ trekking xuyên rừng và hít thở bầu không khí trong lành',
      'Tham quan Rừng thông cốt 400 m, Rừng hoa dã quỳ (theo mùa) và Nhà thờ cổ',
      'Săn mây sáng sớm hoặc dã ngoại tại các khu vực được phép',
    ],
    facilities: ['Cổng kiểm soát vào Vườn', 'Khu vực gửi xe theo tuyến quy định', 'Điểm dừng chân cốt 400 m'],
    suitableFor: ['Người yêu thiên nhiên', 'Nhóm bạn trekking', 'Gia đình dã ngoại', 'Nhiếp ảnh'],
    needsConfirmation: ['Lịch đón khách thực tế', 'Tuyến xe được phép di chuyển lên từng cốt cao', 'Quy định dã ngoại và an toàn rừng'],
    galleryCaptions: [
      'Cung đường xuyên rừng xanh mát dẫn lên các cốt cao Ba Vì',
      'Biển mây và ánh nắng sớm trên sườn núi Tản Viên',
      'Không gian rừng thông và thảm thực vật bản địa',
    ],
    locationNote: 'Khu vực dãy núi Ba Vì (cách trung tâm Hà Nội khoảng 60km về phía Tây).',
    relatedDestinationIds: ['D02', 'D03', 'D04', 'D10'],
    adultPrice: 60000,
    parkingFee: 5000,
    feeNote:
      'Mức vé tham quan 60.000 VNĐ/người lớn và gửi xe tham khảo 5.000 VNĐ trích từ bảng dự toán hành trình mẫu (BV03, BV04, BV16, BV17, BV20). Giá thực tế và ưu đãi học sinh/sinh viên/trẻ em cần xác nhận trước khi khởi hành.',
    season: 'Quanh năm; săn mây và hoa dã quỳ tập trung dịp cuối năm',
    difficulty: 'moderate',
    accessibility: 'Tuyến đường dốc và có đoạn bậc đá ở các điểm trên cao; cần kiểm tra phương tiện được phép lên núi.',
    rainFallback: 'Nếu đường lên núi trơn trượt hoặc sương mù dày, điều chỉnh lịch trình sang các điểm dưới chân núi.',
    editorialFeatured: true,
    verificationStatus: 'estimated',
  },
  D02: {
    tagline: 'Khoảng rừng thông tĩnh lặng cho những buổi dạo bộ và dã ngoại nhẹ nhàng',
    shortIntro:
      'Dạo bước dưới tán thông cao vút ở cốt 400 m trong khuôn viên Vườn quốc gia Ba Vì để tận hưởng làn gió mát và nhịp thở chậm của núi rừng.',
    storyParagraphs: [
      'Là điểm dừng chân thuộc Vườn quốc gia Ba Vì (D01), Rừng thông cốt 400 m phù hợp cho cả nhóm bạn đi trong ngày lẫn gia đình muốn có khoảng nghỉ thư thái giữa cây xanh.',
      'Từ đây du khách có thể tiếp tục di chuyển đến Nhà thờ cổ Ba Vì hoặc tìm hiểu lối vào khu vực ngắm hoa dã quỳ vào cuối thu.',
    ],
    durationLabel: '1–2 giờ',
    topicLabel: 'Thiên nhiên',
    ctaLabel: 'Khám phá ngay',
    mood: 'forest',
    highlights: [
      'Không gian rừng thông thoáng đãng, thuận tiện kết hợp trong lịch trình 1 ngày (BV03, BV22).',
      'Thích hợp cho hoạt động dạo bộ, nghỉ chân và chụp ảnh dưới tán rừng.',
    ],
    experiences: ['Đi bộ dưới tán rừng thông', 'Nghỉ chân dã ngoại tại khu vực cho phép', 'Chụp ảnh ánh nắng xuyên rừng'],
    facilities: ['Khu vực dừng chân trong khuôn viên Vườn quốc gia', 'Lối dạo bộ dưới tán thông'],
    suitableFor: ['Gia đình', 'Nhóm bạn trẻ', 'Người thích đi bộ nhẹ'],
    needsConfirmation: ['Lối vào từng khu vực', 'Khu vực được phép dã ngoại', 'Quy định bảo vệ rừng'],
    galleryCaptions: [
      'Hàng thông cao vút đón nắng sớm ở cốt 400 m',
      'Lối đi bộ len giữa thảm lá thông khô',
      'Khoảng không gian xanh mát cho hoạt động nghỉ chân',
    ],
    locationNote: 'Điểm tham quan nằm bên trong Vườn quốc gia Ba Vì (trực thuộc D01).',
    relatedDestinationIds: ['D01', 'D03', 'D04', 'D13'],
    feeNote:
      'Thuộc Vườn quốc gia Ba Vì (D01): không tính trùng vé vào cổng nếu đã tính vé vào Vườn trong cùng một lượt.',
    season: 'Quanh năm',
    difficulty: 'easy',
    accessibility: 'Địa hình tương đối êm ở cốt 400 m, cần kiểm tra lối đi bộ thực tế trước khi đưa người lớn tuổi hoặc xe đẩy.',
    rainFallback: 'Nếu trời mưa, ưu tiên rút ngắn thời gian ngoài trời và di chuyển về điểm có mái che dưới chân núi.',
    verificationStatus: 'pending',
  },
  D03: {
    tagline: 'Sắc vàng đặc trưng mỗi độ cuối thu - đầu đông trên sườn núi Ba Vì',
    shortIntro:
      'Đắm mình trong sắc vàng rực rỡ của mùa hoa dã quỳ nở rộ hai bên cung đường rừng bên trong Vườn quốc gia Ba Vì.',
    storyParagraphs: [
      'Rừng hoa dã quỳ là điểm trải nghiệm theo mùa đặc sắc nằm trong khuôn viên Vườn quốc gia Ba Vì (D01), xuất hiện trong hành trình chuyên đề BV20 - Lối về miền hoa.',
      'Do hoa nở phụ thuộc vào điều kiện thời tiết từng năm, nhóm du khách nên kiểm tra tình trạng mùa hoa và khu vực mở cửa của Vườn trước ngày khởi hành.',
    ],
    durationLabel: '45–90 phút',
    topicLabel: 'Theo mùa',
    ctaLabel: 'Khám phá ngay',
    mood: 'forest',
    highlights: [
      'Điểm nhấn theo mùa thu hút du khách yêu thiên nhiên và nhiếp ảnh.',
      'Nên khởi hành sớm vào buổi sáng để tận hưởng không khí dịu mát và tránh ùn ứ tuyến đường núi.',
    ],
    experiences: ['Ngắm hoa dã quỳ nở theo mùa', 'Dạo bộ và chụp ảnh cảnh quan núi rừng'],
    facilities: ['Cung đường tham quan nội bộ Vườn quốc gia Ba Vì'],
    suitableFor: ['Người yêu cảnh quan theo mùa', 'Nhiếp ảnh', 'Nhóm bạn'],
    needsConfirmation: ['Thời điểm hoa nở thực tế trong năm', 'Khu vực mở cửa đón khách của Vườn'],
    galleryCaptions: [
      'Thảm hoa dã quỳ vàng rực bên triền dốc núi Ba Vì',
      'Ánh nắng sáng trên lối mòn mùa hoa nở',
      'Sắc vàng hoa dã quỳ nổi bật trên nền rừng xanh thẫm',
    ],
    locationNote: 'Khu vực ngắm hoa thuộc Vườn quốc gia Ba Vì (trực thuộc D01).',
    relatedDestinationIds: ['D01', 'D02', 'D04', 'D08'],
    feeNote:
      'Thuộc Vườn quốc gia Ba Vì (D01): không tính trùng vé vào cổng nếu đã có vé vào Vườn trong cùng lượt tham quan.',
    season: 'Theo mùa (cuối thu - đầu đông, phụ thuộc thời tiết từng năm)',
    difficulty: 'moderate',
    seasonal: true,
    rainFallback: 'Nếu ngoài mùa hoa hoặc trời mưa sương mù dày, chuyển sang tham quan Rừng thông cốt 400 m hoặc Đồi chè Ba Trại.',
    verificationStatus: 'pending',
  },
  D04: {
    tagline: 'Dấu tích kiến trúc Pháp phủ rêu xanh giữa màn sương rừng đại ngàn',
    shortIntro:
      'Khám phá dấu tích kiến trúc Pháp giữa núi rừng Ba Vì, nơi những bức tường phủ rêu và vòm cửa cổ kính gợi lại một miền ký ức của thời gian.',
    storyParagraphs: [
      'Ẩn mình dưới những tán cây cổ thụ bên trong Vườn quốc gia Ba Vì (D01), Nhà thờ cổ là một trong những điểm dừng mang chiều sâu lịch sử và thẩm mỹ thị giác đặc trưng nhất trên đỉnh Tản.',
      'Du khách cần kiểm tra trước tình trạng mở cửa từng khu vực và tuân thủ quy định bảo tồn di tích khi tham quan, chụp ảnh.',
    ],
    durationLabel: '30–60 phút',
    topicLabel: 'Di sản, check-in',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'heritage',
    highlights: [
      'Kiến trúc đá rêu phong tạo nên không gian tĩnh lặng giữa rừng núi.',
      'Dễ kết hợp cùng Rừng thông cốt 400 m (D02) và Rừng hoa dã quỳ (D03) trong một lần lên Vườn.',
    ],
    experiences: ['Tìm hiểu dấu ấn kiến trúc cổ giữa rừng', 'Tham quan và chụp ảnh bảo tồn'],
    facilities: ['Lối đi bộ dẫn vào khu di tích trong Vườn quốc gia'],
    suitableFor: ['Người yêu kiến trúc - di sản', 'Nhiếp ảnh', 'Khách đi Vườn quốc gia'],
    needsConfirmation: ['Tình trạng mở cửa khu vực di tích', 'Quy định chụp ảnh và bảo tồn'],
    galleryCaptions: [
      'Những bức tường đá phủ rêu phong dưới tán rừng cổ thụ',
      'Khung vòm cửa đá đón sương mù trên sườn núi Ba Vì',
      'Không gian trầm mặc gợi ký ức thời gian giữa núi rừng',
    ],
    locationNote: 'Di tích nằm bên trong khuôn viên Vườn quốc gia Ba Vì (trực thuộc D01).',
    relatedDestinationIds: ['D01', 'D02', 'D10', 'D09'],
    feeNote:
      'Thuộc Vườn quốc gia Ba Vì (D01): sử dụng chung vé vào cổng Vườn trong cùng một lượt.',
    season: 'Quanh năm',
    difficulty: 'moderate',
    accessibility: 'Lối lên có bậc thang và nền đá ẩm rêu; cần đi giày bám tốt.',
    rainFallback: 'Nếu khu vực nhà thờ cổ hạn chế tham quan khi thời tiết xấu, kéo dài thời gian tại Rừng thông cốt 400 m hoặc di chuyển xuống chân núi.',
    verificationStatus: 'pending',
  },
  D05: {
    tagline: 'Không gian sơn thủy hữu tình với tầng thác, dòng suối và thảm thực vật xanh mát',
    shortIntro:
      'Lạc bước vào không gian sơn thủy hữu tình với những tầng thác, dòng suối trong lành và thảm thực vật xanh mát trải dài dưới chân núi Tản Viên.',
    storyParagraphs: [
      'Thiên Sơn - Suối Ngà mang vẻ đẹp hài hòa giữa núi rừng, khe suối và các khoảng nghỉ thư giãn bên dòng nước mát lành dưới chân núi Tản.',
      'Đây là lựa chọn phù hợp cho nhóm gia đình hoặc cặp đôi muốn dành từ nửa ngày đến một ngày trọn vẹn hòa mình với thiên nhiên (có điểm dấu mộc Hộ chiếu P04 - Sơn thủy hữu tình).',
    ],
    durationLabel: '3–5 giờ',
    topicLabel: 'Thiên nhiên',
    ctaLabel: 'Khám phá ngay',
    mood: 'forest',
    highlights: [
      'Cảnh quan thác nước, suối tự nhiên và cây xanh rợp bóng.',
      'Điểm dừng tích hợp dấu mộc Hộ chiếu P04 (Sơn thủy hữu tình).',
    ],
    experiences: ['Tản bộ ngắm thác nước và suối rừng', 'Nghỉ ngơi thư giãn giữa thiên nhiên', 'Check-in nhận dấu mộc P04'],
    facilities: ['Khuôn viên cảnh quan sinh thái suối thác'],
    suitableFor: ['Gia đình', 'Cặp đôi', 'Nhóm bạn thích không gian sinh thái'],
    needsConfirmation: ['Khu vực hoạt động khi trời mưa', 'Giá vé và giờ mở cửa cập nhật theo mùa'],
    galleryCaptions: [
      'Dòng thác đổ xuống mặt hồ trong veo giữa đại ngàn',
      'Lối đi ven suối dưới tán cây xanh chân núi Tản',
      'Không gian sơn thủy tĩnh lặng tại Thiên Sơn - Suối Ngà',
    ],
    locationNote: 'Khu vực chân núi Tản Viên, Ba Vì (chỉ đường chi tiết theo cơ sở/cổng chính xác định).',
    relatedDestinationIds: ['D06', 'D01', 'D07', 'D08'],
    feeNote: 'Chờ xác nhận bảng giá vé chính thức theo độ tuổi và mùa vụ.',
    season: 'Thích hợp quanh năm, đặc biệt mùa hè mát mẻ bên suối thác',
    difficulty: 'moderate',
    rainFallback: 'Cần xác nhận trước các khu vực có mái che và lối đi an toàn khi trời mưa.',
    verificationStatus: 'pending',
  },
  D06: {
    tagline: 'Suối thác tự nhiên chảy qua ghềnh đá và khoảng thư giãn giữa núi rừng',
    shortIntro:
      'Men theo những dòng suối mát lành, khám phá vẻ đẹp hoang sơ của núi rừng và tận hưởng những phút giây thư giãn giữa thiên nhiên.',
    storyParagraphs: [
      'Khoang Xanh - Suối Tiên kết hợp cảnh quan suối thác tự nhiên với nhiều hoạt động tham quan và vui chơi giải trí phục vụ đa dạng lứa tuổi.',
      'Địa điểm này nằm trong danh sách 12 dấu mộc Hộ chiếu Ba Vì với dấu mộc P02 - Dòng suối xanh.',
    ],
    durationLabel: '3–5 giờ',
    topicLabel: 'Vui chơi',
    ctaLabel: 'Khám phá ngay',
    mood: 'lake',
    highlights: [
      'Không gian suối chảy qua ghềnh đá gắn với nhiều hoạt động trải nghiệm trong ngày.',
      'Tích hợp dấu mộc Hộ chiếu P02 (Dòng suối xanh).',
    ],
    experiences: ['Dạo bước bên thác nước tự nhiên và ghềnh đá', 'Tham gia hoạt động vui chơi - thư giãn tại khu du lịch', 'Sưu tầm dấu mộc P02'],
    facilities: ['Khu cảnh quan suối thác', 'Khu vực trò chơi & dịch vụ nội khu'],
    suitableFor: ['Gia đình', 'Nhóm bạn', 'Đoàn thể tham quan trong ngày'],
    needsConfirmation: ['Điều kiện tham gia từng trò chơi (chiều cao, độ tuổi)', 'Giá vé trọn gói và dịch vụ tính riêng'],
    galleryCaptions: [
      'Dòng suối mát lành len qua các ghềnh đá tự nhiên',
      'Thác nước trắng xóa giữa thảm thực vật xanh rì',
      'Không gian thư giãn ngoài trời dưới chân núi Ba Vì',
    ],
    locationNote: 'Khu vực dưới chân núi Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D05', 'D07', 'D01', 'D08'],
    feeNote: 'Chờ xác nhận bảng giá vé cổng và các gói trò chơi cụ thể.',
    season: 'Quanh năm',
    difficulty: 'easy',
    verificationStatus: 'pending',
  },
  D07: {
    tagline: 'Một ngày tràn đầy năng lượng với vui chơi, giải trí và cảnh quan chân núi Tản',
    shortIntro:
      'Tận hưởng một ngày tràn đầy năng lượng với các hoạt động vui chơi, giải trí và thư giãn giữa không gian thiên nhiên dưới chân núi Tản Viên.',
    storyParagraphs: [
      'Khu du lịch Ao Vua là điểm hẹn quen thuộc cho gia đình có trẻ nhỏ, đoàn học sinh và nhóm đông người trong các hành trình vui chơi trọn ngày (như mẫu BV05).',
      'Bên cạnh không gian hồ nước và thác nước, du khách có thể sưu tầm dấu mộc Hộ chiếu P03 - Huyền tích Ao Vua.',
    ],
    durationLabel: '4–6 giờ',
    topicLabel: 'Vui chơi',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'lake',
    highlights: [
      'Kết hợp giữa cảnh quan suối thác dưới chân núi Tản và tổ hợp vui chơi giải trí.',
      'Phù hợp cho lịch trình cả ngày của gia đình và đoàn đông người.',
      'Thuộc danh mục 12 dấu mộc Hộ chiếu Ba Vì (P03 - Huyền tích Ao Vua).',
    ],
    experiences: ['Vui chơi giải trí ngoài trời', 'Tham quan cảnh quan hồ nước và thác nước chân núi Tản', 'Nhận dấu mộc Hộ chiếu P03'],
    facilities: ['Tổ hợp vui chơi giải trí', 'Khu cảnh quan hồ và thác nước'],
    suitableFor: ['Gia đình có trẻ nhỏ', 'Trường học', 'Nhóm bạn', 'Đoàn công ty'],
    needsConfirmation: ['Giá vé theo chiều cao và trẻ em', 'Danh mục dịch vụ tính riêng ngoài vé chính', 'Lịch vận hành trò chơi khi trời mưa'],
    galleryCaptions: [
      'Toàn cảnh hồ nước và sườn núi phía sau khu du lịch Ao Vua',
      'Dòng thác mát lành và mảng xanh khuôn viên chân núi',
      'Không gian hoạt động vui chơi ngoài trời cho cả gia đình',
    ],
    locationNote: 'Khu vực chân núi Tản Viên, Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D06', 'D05', 'D12', 'D08'],
    feeNote:
      'Khoản dự toán vé và dịch vụ vui chơi mẫu trong BV05 là 220.000 VNĐ/người (tạm tính đồng mức cho nhóm 4 người). Giá vé trẻ em theo chiều cao và các trò chơi tính riêng cần xác nhận trực tiếp trước chuyến đi.',
    season: 'Quanh năm',
    difficulty: 'easy',
    editorialFeatured: true,
    verificationStatus: 'estimated',
  },
  D08: {
    tagline: 'Mặt hồ rộng lớn bình yên với những hòn đảo xanh soi bóng núi Ba Vì',
    shortIntro:
      'Tìm về khoảng trời bình yên bên mặt hồ rộng lớn, nơi những hòn đảo xanh thấp thoáng giữa làn nước và bóng núi Ba Vì in trên mặt hồ.',
    storyParagraphs: [
      'Hồ Suối Hai là điểm dừng lý tưởng cho những buổi chiều thư thái, ngắm hoàng hôn hoặc kết hợp nghỉ dưỡng chậm trong hành trình 1–4 ngày.',
      'Nơi đây gắn liền với dấu mộc P09 - Bình yên mặt hồ trong bộ sưu tập Hộ chiếu Ba Vì.',
    ],
    durationLabel: '1–2 giờ',
    topicLabel: 'Thiên nhiên',
    ctaLabel: 'Khám phá ngay',
    mood: 'lake',
    highlights: [
      'Không gian mặt hồ thoáng rộng, bình yên, thích hợp ngắm cảnh và dạo bộ nhẹ.',
      'Dễ kết hợp cùng các điểm lưu trú và Đồi chè Ba Trại (BV13, BV30).',
    ],
    experiences: ['Ngắm toàn cảnh mặt hồ và đảo xanh', 'Đón hoàng hôn bên bờ hồ', 'Check-in dấu mộc P09'],
    facilities: ['Không gian cảnh quan ven hồ'],
    suitableFor: ['Cặp đôi', 'Nhóm bạn thích sự yên tĩnh', 'Khách đi một mình', 'Gia đình'],
    needsConfirmation: ['Lối tiếp cận bờ hồ an toàn', 'Khu vực được phép dừng chân và tham quan'],
    galleryCaptions: [
      'Mặt hồ Suối Hai rộng mở với những hòn đảo xanh giữa làn nước',
      'Ánh chiều buông xuống mặt hồ in bóng dãy núi Ba Vì',
      'Khoảng lặng bình yên dành cho những chuyến đi chậm',
    ],
    locationNote: 'Khu vực Hồ Suối Hai, Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D13', 'D01', 'D17', 'D20'],
    feeNote: 'Chờ xác nhận chi phí khu vực dừng hoặc dịch vụ ven hồ nếu có.',
    season: 'Quanh năm, đẹp nhất vào sáng sớm hoặc chiều muộn',
    difficulty: 'easy',
    rainFallback: 'Nếu trời mưa gió không thể dạo hồ, ưu tiên không gian nghỉ ngơi trong nhà tại cơ sở lưu trú.',
    verificationStatus: 'pending',
  },
  D09: {
    tagline: 'Địa danh lịch sử linh thiêng giữa rừng cây gắn liền với Chủ tịch Hồ Chí Minh',
    shortIntro:
      'Tìm về địa danh lịch sử gắn liền với Chủ tịch Hồ Chí Minh, nơi lưu giữ những dấu ấn về cuộc đời, sự nghiệp và những năm tháng hoạt động cách mạng của Người.',
    storyParagraphs: [
      'Khu di tích K9 - Đá Chông là điểm đến lịch sử quan trọng hàng đầu tại Ba Vì, phù hợp với các hành trình tìm hiểu truyền thống, lớp học lịch sử ngoài trời (BV06) và du khách quan tâm giá trị văn hóa dân tộc.',
      'Khi đưa đoàn đến tham quan K9, cần xác nhận trước thủ tục đăng ký, lịch tiếp nhận đoàn, giấy tờ cần thiết và quy định ghi hình. Đây cũng là điểm nhận dấu mộc Hộ chiếu P05 - Dấu ấn lịch sử.',
    ],
    durationLabel: '1,5–2 giờ',
    topicLabel: 'Lịch sử',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'heritage',
    highlights: [
      'Khu nhà sàn và không gian di tích lịch sử được gìn giữ trang nghiêm giữa rừng cây.',
      'Phù hợp cho chuyến đi học tập lịch sử, gia đình và khách tìm về cội nguồn.',
      'Điểm đóng dấu mộc Hộ chiếu P05 (Dấu ấn lịch sử).',
    ],
    experiences: ['Tham quan khu di tích và tìm hiểu tư liệu lịch sử', 'Nghe thuyết minh về những năm tháng lịch sử của Bác', 'Lưu dấu mộc P05'],
    facilities: ['Khu đón tiếp và hướng dẫn đoàn theo lịch đăng ký'],
    suitableFor: ['Đoàn trường học', 'Gia đình nhiều thế hệ', 'Khách yêu lịch sử Việt Nam'],
    needsConfirmation: ['Thủ tục đăng ký và lịch tiếp nhận đoàn', 'Giấy tờ cần mang theo khi vào khu di tích', 'Quy định trang phục và ghi hình'],
    galleryCaptions: [
      'Khu nhà sàn di tích K9 tĩnh lặng dưới tán rừng Ba Vì',
      'Hàng cây xanh dẫn lối vào khu tưởng niệm lịch sử',
      'Không gian trang nghiêm lưu giữ những ký ức cách mạng',
    ],
    locationNote: 'Khu vực Đá Chông, Ba Vì, Hà Nội (cần xác nhận cổng đón tiếp theo lịch đoàn).',
    relatedDestinationIds: ['D12', 'D11', 'D10', 'D14'],
    reservationRequired: true,
    editorialFeatured: true,
    accessibility: 'Cần lưu ý quy định di chuyển và khu vực đi bộ bên trong di tích.',
    verificationStatus: 'pending',
  },
  D10: {
    tagline: 'Nơi thờ Đức Thánh Tản Viên giữa mây trời trên đỉnh núi thiêng',
    shortIntro:
      'Theo những bậc đá lên đỉnh núi thiêng, khám phá nơi thờ Đức Thánh Tản Viên và cảm nhận không gian tín ngưỡng giữa đại ngàn hùng vĩ.',
    storyParagraphs: [
      'Nằm ở vị trí cao trên núi Tản Viên, Đền Thượng là điểm hành hương linh thiêng gắn với truyền thuyết Sơn Tinh - Thủy Tinh và tín ngưỡng thờ Tản Viên Sơn Thánh.',
      'Hành trình chinh phục các bậc đá đòi hỏi sự chuẩn bị thể lực vừa phải và sắp xếp giờ xuống núi hợp lý; du khách đạt dấu mộc P06 - Đỉnh thiêng Tản Viên tại đây.',
    ],
    durationLabel: '1–2 giờ',
    topicLabel: 'Tâm linh',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'heritage',
    highlights: [
      'Ngôi đền tựa vào vách núi đá giữa biển mây trên đỉnh Tản Viên.',
      'Kết nối mạch tín ngưỡng cùng Đền Trung (D11) và Đền Hạ (D12).',
    ],
    experiences: ['Leo bậc đá lên đỉnh núi thiêng Tản Viên', 'Chiêm bái và tìm hiểu truyền thuyết Đức Thánh Tản', 'Sưu tầm dấu mộc P06'],
    facilities: ['Hệ thống bậc đá lên đền trên núi cao'],
    suitableFor: ['Khách hành hương văn hóa - tâm linh', 'Người có thể lực phù hợp leo bậc thang'],
    needsConfirmation: ['Tình trạng đường lên và bậc đá theo thời tiết', 'Khung giờ về an toàn trước khi trời tối'],
    galleryCaptions: [
      'Mái đền cổ kính tựa vào vách đá giữa mây trời đỉnh Tản',
      'Lối bậc đá dẫn qua rừng cây lên điểm thờ tự trên cao',
      'Góc nhìn toàn cảnh đại ngàn từ khu vực Đền Thượng',
    ],
    locationNote: 'Khu vực đỉnh núi Tản Viên, Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D11', 'D12', 'D01', 'D04'],
    difficulty: 'challenging',
    accessibility: 'Có nhiều bậc đá dốc trên cao; không phù hợp cho người hạn chế leo cầu thang hoặc xe lăn.',
    rainFallback: 'Khi trời mưa hoặc sương mù dày làm trơn bậc đá, cân nhắc chuyển sang chiêm bái tại Đền Hạ dưới chân núi.',
    verificationStatus: 'pending',
  },
  D11: {
    tagline: 'Ngôi đền trầm mặc ẩn mình giữa sườn núi và rừng cây Ba Vì',
    shortIntro:
      'Ẩn mình giữa sườn núi Ba Vì, Đền Trung mang vẻ đẹp cổ kính, trầm mặc, lưu giữ những giá trị tín ngưỡng lâu đời của vùng đất xứ Đoài.',
    storyParagraphs: [
      'Là điểm dừng nối giữa Đền Hạ (D12) dưới chân núi và Đền Thượng (D10) trên đỉnh cao, Đền Trung mang lại khoảng tĩnh lặng đặc trưng của không gian thờ tự giữa rừng cây.',
      'Điểm đến gắn với dấu mộc Hộ chiếu P07 - Linh thiêng núi Tản.',
    ],
    durationLabel: '45–60 phút',
    topicLabel: 'Tâm linh',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'heritage',
    highlights: [
      'Kiến trúc cổ kính nằm hài hòa giữa sườn núi và tán rừng xanh.',
      'Thuận tiện kết hợp trong chuỗi tham quan ba ngôi đền Tản Viên (D10 - D11 - D12).',
    ],
    experiences: ['Chiêm bái không gian thờ tự cổ kính', 'Tìm hiểu giá trị tín ngưỡng vùng xứ Đoài', 'Lưu dấu mộc P07'],
    facilities: ['Không gian sân đền và lối tiếp cận theo sườn núi'],
    suitableFor: ['Khách tìm hiểu văn hóa tâm linh', 'Gia đình', 'Người yêu di sản xứ Đoài'],
    needsConfirmation: ['Lối đi và điểm đỗ xe phù hợp theo loại phương tiện'],
    galleryCaptions: [
      'Mái ngói rêu phong của Đền Trung ẩn giữa rừng cây sườn núi',
      'Khoảng sân tĩnh lặng nơi sườn núi Tản Viên',
      'Không gian văn hóa tín ngưỡng lâu đời của người dân xứ Đoài',
    ],
    locationNote: 'Khu vực sườn núi Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D10', 'D12', 'D09', 'D01'],
    difficulty: 'moderate',
    verificationStatus: 'pending',
  },
  D12: {
    tagline: 'Không gian văn hóa tâm linh dưới chân núi Tản gắn với lễ hội đầu xuân',
    shortIntro:
      'Ghé thăm không gian văn hóa tâm linh dưới chân núi Tản, nơi những nghi lễ truyền thống và lễ hội đầu xuân tiếp nối câu chuyện về vị thần núi trong tâm thức người Việt.',
    storyParagraphs: [
      'Nằm ở vị trí thuận tiện dưới chân núi Tản Viên, Đền Hạ thường được lựa chọn làm điểm khởi đầu thanh bình cho hành trình nửa ngày (BV01 - Buổi sớm bên Đền Hạ) hoặc chặng hành hương kết hợp Đền Trung và K9.',
      'Du khách có thể lưu lại dấu mộc P08 - Về miền huyền tích trong Hộ chiếu Ba Vì.',
    ],
    durationLabel: '30–60 phút',
    topicLabel: 'Tâm linh',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'heritage',
    highlights: [
      'Tiếp cận dễ dàng dưới chân núi, phù hợp cả lịch trình buổi sớm nhẹ nhàng (BV01).',
      'Nơi diễn ra nhiều nghi lễ truyền thống trong lễ hội Tản Viên Sơn Thánh.',
    ],
    experiences: ['Tham quan cổng đền và không gian kiến trúc truyền thống', 'Tìm hiểu lễ hội và tín ngưỡng Sơn Tinh', 'Lưu dấu mộc P08'],
    facilities: ['Khuôn viên đền dưới chân núi'],
    suitableFor: ['Mọi lứa tuổi', 'Người cao tuổi', 'Gia đình nhiều thế hệ'],
    needsConfirmation: ['Lối tiếp cận và quy định trang phục, ứng xử tại đền'],
    galleryCaptions: [
      'Cổng Đền Hạ trang nghiêm dưới chân dãy núi Tản Viên',
      'Không gian văn hóa lễ hội truyền thống vùng Ba Vì',
      'Khoảng sân bình yên vào buổi sáng sớm tại Đền Hạ',
    ],
    locationNote: 'Khu vực chân núi Tản Viên, Ba Vì, Hà Nội.',
    relatedDestinationIds: ['D11', 'D10', 'D09', 'D08'],
    difficulty: 'easy',
    accessibility: 'Vị trí dưới chân núi, tiếp cận thuận lợi hơn so với Đền Thượng trên đỉnh cao.',
    verificationStatus: 'pending',
  },
  D13: {
    tagline: 'Những luống chè xanh mướt uốn lượn và câu chuyện từ búp non đến chén trà',
    shortIntro:
      'Thả bước giữa những đồi chè xanh mướt, hít hà hương chè mới và cảm nhận vẻ đẹp thanh bình của miền quê dưới chân núi Tản.',
    storyParagraphs: [
      'Dạo giữa những luống chè ở Ba Trại, bạn có thể tìm hiểu cách người làm chè chọn búp và pha một ấm trà. Nếu muốn tự tay hái chè hoặc trải nghiệm sao chè thủ công cùng người dân (như hành trình BV02), bạn nhớ hẹn trước với cơ sở nhé.',
      'Thời lượng dạo cảnh và tham quan cơ sở tham khảo 1–2 giờ (hoặc khoảng 3 giờ nếu kết hợp đủ phần chế biến, thưởng trà và mua quà). Đồi chè Ba Trại tương ứng dấu mộc P10 - Hương chè xứ Đoài.',
    ],
    durationLabel: '1–2 giờ',
    topicLabel: 'Nông nghiệp',
    ctaLabel: 'Khám phá ngay',
    mood: 'tea',
    highlights: [
      'Cảnh quan luống chè xanh uốn lượn trên triền đồi vào buổi sáng sớm.',
      'Trải nghiệm hái chè, sao chè thủ công và thưởng trà khi đặt lịch trước với cơ sở.',
      'Gắn với dấu mộc Hộ chiếu P10 (Hương chè xứ Đoài).',
    ],
    experiences: [
      'Thả bước ngắm đồi chè và tìm hiểu nghề chè Ba Trại',
      'Đeo gùi hái chè cùng người dân và thưởng thức ấm trà mới sao (cần hẹn trước)',
      'Lưu dấu mộc P10 trong Hộ chiếu Ba Vì',
    ],
    facilities: ['Các cơ sở làm chè địa phương (xác nhận theo lịch đón khách)'],
    suitableFor: ['Cặp đôi', 'Nhóm bạn', 'Gia đình', 'Du khách yêu nông nghiệp bản địa'],
    needsConfirmation: ['Tên cơ sở đón khách cụ thể', 'Lịch hoạt động hái chè và thưởng trà buổi sáng/chiều', 'Chi phí trải nghiệm thực tế và quy định khu vực canh tác'],
    galleryCaptions: [
      'Những luống chè Ba Trại xanh mướt trong nắng sớm',
      'Hoạt động chọn từng búp chè non cùng người trồng chè địa phương',
      'Không gian thưởng trà mộc mạc giữa vùng quê chân núi Tản',
    ],
    locationNote: 'Khu vực xã Ba Trại, Ba Vì, Hà Nội (cần xác nhận tên cơ sở đón tiếp trước khi đi).',
    relatedDestinationIds: ['D08', 'D14', 'D19', 'D01'],
    feeNote:
      'Chí phí trải nghiệm tại cơ sở chè dao động tham khảo khoảng 50.000–70.000 VNĐ/người trong mẫu BV02/BV03; cần liên hệ cơ sở để xác nhận trước khi đặt lịch và không tự ý đi vào khu vực canh tác.',
    season: 'Quanh năm, đẹp nhất vào buổi sáng khi trời khô ráo',
    difficulty: 'easy',
    reservationRequired: true,
    verificationStatus: 'pending',
  },
  D14: {
    tagline: 'Gặp gỡ đồng bào Dao Quần Chẹt và tri thức cây thuốc Nam trao truyền qua nhiều thế hệ',
    shortIntro:
      'Ghé bản Miền, gặp gỡ đồng bào Dao Quần Chẹt và khám phá những tri thức dân gian về cây thuốc Nam được trao truyền qua nhiều thế hệ.',
    storyParagraphs: [
      'Bản Miền là điểm hẹn tiêu biểu của du lịch cộng đồng Ba Vì, nơi du khách được lắng nghe câu chuyện nghề thuốc Nam truyền thống, tham quan vườn dược liệu và cảm nhận nhịp sống hiền hòa của đồng bào Dao.',
      'Hoạt động tại Bản Miền thường được đặt lịch qua đầu mối đón khách cộng đồng và liên kết trực tiếp với nhóm cơ sở tắm lá thuốc người Dao (D18) cùng dấu mộc P12 - Tri thức đại ngàn.',
    ],
    durationLabel: '2–3 giờ',
    topicLabel: 'Cộng đồng',
    ctaLabel: 'Tìm hiểu thêm',
    mood: 'craft',
    highlights: [
      'Gặp gỡ cộng đồng Dao Quần Chẹt với trang phục và phong tục bản địa.',
      'Khám phá vườn dược liệu và quy trình chế biến thuốc Nam cổ truyền.',
      'Điểm đóng dấu mộc Hộ chiếu P12 (Tri thức đại ngàn).',
    ],
    experiences: ['Tìm hiểu nghề thuốc Nam và vườn thảo dược người Dao', 'Giao lưu văn hóa cộng đồng bản địa', 'Lưu dấu mộc P12'],
    facilities: ['Không gian đón tiếp cộng đồng tại Bản Miền'],
    suitableFor: ['Người yêu văn hóa bản địa', 'Đoàn học tập trải nghiệm', 'Gia đình', 'Du khách quốc tế'],
    needsConfirmation: ['Đầu mối đón khách cộng đồng', 'Sức chứa và lịch tiếp đón theo đoàn'],
    galleryCaptions: [
      'Trang phục truyền thống và nét sinh hoạt bình dị tại Bản Miền',
      'Vườn cây thuốc Nam và thảo dược bản địa trên sườn đồi',
      'Hoạt động chế biến và chia sẻ tri thức dân gian của đồng bào Dao',
    ],
    locationNote: 'Khu vực Bản Miền, Ba Vì, Hà Nội (cần liên hệ đầu mối đón khách trước khi ghé thăm).',
    relatedDestinationIds: ['D18', 'D13', 'D09', 'D19'],
    feeNote: 'Chi phí trải nghiệm văn hóa tại Bản Miền tham khảo khoảng 90.000 VNĐ/người trong mẫu BV07; cần xác nhận theo quy mô đoàn và hoạt động cụ thể.',
    season: 'Quanh năm',
    difficulty: 'easy',
    reservationRequired: true,
    verificationStatus: 'pending',
  },
  D15: {
    tagline: 'Nhóm dịch vụ tham quan trang trại chăn nuôi bò sữa và sản phẩm từ sữa Ba Vì',
    shortIntro:
      'Thử sức làm người nông dân tại các trang trại bò sữa, tìm hiểu hành trình từ đồng cỏ đến ly sữa và thưởng thức những sản phẩm đặc trưng của Ba Vì.',
    storyParagraphs: [
      'Đây là nhóm dịch vụ địa phương (gồm nhiều trang trại đối tác tại Ba Vì), phù hợp cho gia đình có trẻ nhỏ và người yêu thích trải nghiệm nông nghiệp.',
      'Nhóm dịch vụ chỉ gắn địa chỉ, lịch hẹn và chỉ đường chi tiết khi xác định tên trang trại cụ thể. Điểm nhấn trải nghiệm gắn với dấu mộc P11 - Vị ngọt Ba Vì.',
    ],
    durationLabel: '1,5–2 giờ',
    topicLabel: 'Nông nghiệp',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'tea',
    highlights: [
      'Trải nghiệm quy trình chăm sóc bò sữa và tìm hiểu nghề sữa truyền thống Ba Vì.',
      'Thuộc nhóm dịch vụ D15 gắn với dấu mộc P11 (Vị ngọt Ba Vì).',
    ],
    experiences: ['Cho bò ăn và tham quan chuồng trại cùng người hướng dẫn', 'Tìm hiểu hành trình chế biến sữa tươi và bánh sữa', 'Thưởng thức sản phẩm địa phương tại trang trại'],
    facilities: ['Khu tham quan trang trại theo lịch hẹn của từng đơn vị'],
    suitableFor: ['Gia đình có trẻ em', 'Nhóm học sinh', 'Khách yêu du lịch nông nghiệp'],
    needsConfirmation: ['Tên trang trại bò sữa cụ thể', 'Độ tuổi phù hợp cho từng hoạt động tham quan', 'Lịch đón khách và giá vé vào trại'],
    galleryCaptions: [
      'Không gian đồng cỏ và khu vực chăn nuôi bò sữa tại Ba Vì',
      'Hoạt động tìm hiểu quy trình từ đồng cỏ đến ly sữa tươi',
      'Trải nghiệm tương tác nông nghiệp an toàn cho trẻ em',
    ],
    locationNote: 'Nhóm dịch vụ phân bố theo từng trang trại tại Ba Vì - chỉ cung cấp chỉ đường khi xác nhận đúng tên cơ sở.',
    relatedDestinationIds: ['D16', 'D19', 'D13', 'D07'],
    season: 'Quanh năm',
    difficulty: 'easy',
    reservationRequired: true,
    requiresPartnerConfirmation: true,
    verificationStatus: 'pending',
  },
  D16: {
    tagline: 'Nhóm dịch vụ nông trại giáo dục và hoạt động ngoài trời cho gia đình, trường học',
    shortIntro:
      'Tham gia các hoạt động giáo dục ngoài trời, làm quen với cây trồng vật nuôi và trò chơi vận động lành mạnh tại các nông trại trải nghiệm ở Ba Vì.',
    storyParagraphs: [
      'Nông trại trải nghiệm (D16) đại diện cho nhóm cơ sở đón gia đình và học sinh theo chương trình nửa ngày hoặc một ngày (như mẫu BV14 - Bé tập làm nông dân).',
      'Do mỗi nông trại có chương trình và khu vực mái che khác nhau, việc xác nhận trước lịch trình, độ tuổi tham gia và phương án trời mưa giúp chuyến đi an toàn, chủ động.',
    ],
    durationLabel: '2–3 giờ',
    topicLabel: 'Giáo dục',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'tea',
    highlights: [
      'Hoạt động giáo dục gắn liền với thiên nhiên và nông nghiệp thân thiện môi trường.',
      'Thiết kế phù hợp cho trẻ em học hỏi kỹ năng thực tế ngoài trời.',
    ],
    experiences: ['Tập làm nông dân trồng rau, chăm sóc vật nuôi', 'Trò chơi vận động tập thể theo lứa tuổi', 'Sinh hoạt giáo dục trải nghiệm có hướng dẫn viên'],
    facilities: ['Khu nông trại và không gian sinh hoạt (tùy cơ sở xác nhận)'],
    suitableFor: ['Gia đình có trẻ nhỏ', 'Đoàn học sinh mầm non - tiểu học', 'Nhóm giáo dục ngoài trời'],
    needsConfirmation: ['Tên nông trại cụ thể và chương trình hoạt động', 'Khu vực có mái che khi trời mưa', 'Giá vé trẻ em và phụ huynh'],
    galleryCaptions: [
      'Hoạt động trải nghiệm nông nghiệp ngoài trời cho các bạn nhỏ',
      'Khu vườn xanh mát phục vụ học tập trải nghiệm thiên nhiên',
      'Trò chơi tập thể an toàn tại nông trại sinh thái Ba Vì',
    ],
    locationNote: 'Nhóm dịch vụ theo từng nông trại tại Ba Vì - xác nhận địa chỉ chính xác theo đối tác đã chọn.',
    relatedDestinationIds: ['D15', 'D07', 'D17', 'D19'],
    season: 'Quanh năm',
    difficulty: 'easy',
    reservationRequired: true,
    requiresPartnerConfirmation: true,
    verificationStatus: 'pending',
  },
  D17: {
    tagline: 'Nhóm dịch vụ cắm trại, dã ngoại dưới rừng thông hoặc khoảng xanh ven hồ',
    shortIntro:
      'Cùng bạn bè dựng lều, thưởng thức bữa ăn ngoài trời và lưu giữ những khoảnh khắc đáng nhớ tại các khu vực dã ngoại được phép ở Ba Vì.',
    storyParagraphs: [
      'Khu cắm trại (D17) tổng hợp các bãi cắm trại và điểm dã ngoại hợp pháp, phục vụ nhu cầu đi về trong ngày hoặc lưu trú qua đêm dưới tán cây xanh (như mẫu BV22).',
      'Khách hàng cần xác nhận rõ địa chỉ bãi trại, trang thiết bị cho thuê và quy định an toàn khi ở qua đêm trước khi khởi hành.',
    ],
    durationLabel: 'Nửa ngày hoặc qua đêm',
    topicLabel: 'Dã ngoại',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'forest',
    highlights: [
      'Linh hoạt giữa dã ngoại ban ngày hoặc cắm trại qua đêm giữa thiên nhiên.',
      'Phù hợp cho nhóm bạn trẻ, gia đình năng động và hoạt động gắn kết.',
    ],
    experiences: ['Dựng lều trại tại khu vực được phép', 'Thưởng thức bữa ăn ngoài trời và sinh hoạt tập thể', 'Đón sáng sớm giữa không gian xanh'],
    facilities: ['Bãi cỏ / khuôn viên cắm trại và dịch vụ cho thuê lều (tùy cơ sở)'],
    suitableFor: ['Nhóm bạn', 'Gia đình thích dã ngoại', 'Đoàn teambuilding'],
    needsConfirmation: ['Địa chỉ bãi trại cụ thể', 'Điều kiện an toàn và cấp phép lưu trú qua đêm', 'Thiết bị lều trại sẵn có và phương án mưa'],
    galleryCaptions: [
      'Những chiếc lều cắm trại dựng gọn gàng giữa thảm cỏ xanh',
      'Khoảnh khắc sum họp ngoài trời ấm áp cùng bạn bè và gia đình',
      'Ánh bình minh dịu nhẹ nơi khu dã ngoại Ba Vì',
    ],
    locationNote: 'Nhóm dịch vụ theo từng khu cắm trại được phép tại Ba Vì - chưa gắn tọa độ cố định khi chưa chốt điểm cụ thể.',
    relatedDestinationIds: ['D08', 'D02', 'D20', 'D01'],
    season: 'Thích hợp nhất vào ngày khô ráo, ít mưa',
    difficulty: 'easy',
    reservationRequired: true,
    requiresPartnerConfirmation: true,
    rainFallback: 'Cần hỏi trước phương án chuyển sang homestay, nhà hàng có mái che hoặc đổi ngày nếu có mưa bão.',
    verificationStatus: 'pending',
  },
  D18: {
    tagline: 'Nhóm dịch vụ chăm sóc sức khỏe truyền thống bằng thảo dược bản địa người Dao',
    shortIntro:
      'Trải nghiệm phương thức chăm sóc cơ thể truyền thống của người Dao với những loại thảo dược địa phương trong không gian yên bình của bản làng.',
    storyParagraphs: [
      'Cơ sở tắm lá thuốc (D18) thường được kết hợp sau hành trình leo núi, đi rừng hoặc trong chuyến trải nghiệm văn hóa bản địa cùng đồng bào Dao tại khu vực Bản Miền.',
      'Do sử dụng bồn gỗ và nước thảo dược đun thủ công theo từng lượt khách, du khách cần đặt lịch hẹn trước và kiểm tra điều kiện sức khỏe phù hợp.',
    ],
    durationLabel: '1–1,5 giờ',
    topicLabel: 'Thư giãn',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'craft',
    highlights: [
      'Phương pháp ngâm tắm bồn gỗ kết hợp các loại lá thuốc Nam địa phương.',
      'Giúp thư giãn cơ thể sau hành trình vận động ngoài trời tại Ba Vì.',
    ],
    experiences: ['Ngâm tắm lá thuốc trong bồn gỗ truyền thống', 'Tìm hiểu công dụng thảo dược bản địa của người Dao', 'Thưởng trà thảo mộc nghỉ ngơi'],
    facilities: ['Phòng tắm bồn gỗ và khu chuẩn bị nước lá thuốc (theo cơ sở đặt hẹn)'],
    suitableFor: ['Du khách tìm kiếm nghỉ dưỡng - chăm sóc sức khỏe', 'Khách sau khi trekking', 'Cặp đôi'],
    needsConfirmation: ['Tên cơ sở cụ thể', 'Lịch hẹn chuẩn bị nước thuốc trước giờ đến', 'Điều kiện sức khỏe và lưu ý khi sử dụng'],
    galleryCaptions: [
      'Bồn tắm gỗ ấm áp hòa cùng hương thơm lá thuốc người Dao',
      'Những bó thảo dược tự nhiên chuẩn bị cho bài thuốc tắm cổ truyền',
      'Không gian thư giãn yên tĩnh giữa bản làng Ba Vì',
    ],
    locationNote: 'Nhóm dịch vụ tại các cơ sở người Dao vùng Ba Vì - xác nhận địa chỉ theo lịch hẹn cụ thể.',
    relatedDestinationIds: ['D14', 'D20', 'D13', 'D01'],
    season: 'Quanh năm, đặc biệt thư thái vào những ngày se lạnh',
    difficulty: 'easy',
    reservationRequired: true,
    requiresPartnerConfirmation: true,
    verificationStatus: 'pending',
  },
  D19: {
    tagline: 'Nhóm dịch vụ giới thiệu bánh sữa, sữa tươi, chè Ba Trại, mật ong và sản vật OCOP',
    shortIntro:
      'Ghé thăm các cơ sở giới thiệu đặc sản địa phương để tìm hiểu nguồn gốc, thưởng thức hương vị bản địa và lựa chọn quà mang về từ Ba Vì.',
    storyParagraphs: [
      'Cơ sở giới thiệu đặc sản (D19) quy tụ các điểm trưng bày và bán sản vật đặc trưng như bánh sữa Ba Vì, sữa tươi, chè Ba Trại, mật ong và sản phẩm chế biến OCOP.',
      'Đây là chặng dừng thuận tiện ở cuối hành trình trước khi trở về Hà Nội; du khách nên xác nhận rõ địa chỉ cơ sở uy tín và giờ đóng cửa.',
    ],
    durationLabel: '30–60 phút',
    topicLabel: 'Mua sắm',
    ctaLabel: 'Xem trải nghiệm',
    mood: 'craft',
    highlights: [
      'Kết nối câu chuyện đặc sản địa phương với gian hàng Tinh hoa Ba Vì.',
      'Thuận tiện dừng chân mua quà cuối hành trình tham quan.',
    ],
    experiences: ['Tìm hiểu quy trình và xuất xứ đặc sản vùng núi Tản', 'Thưởng thức thử hương vị đặc sản và sản phẩm OCOP địa phương'],
    facilities: ['Cửa hàng trưng bày sản vật (tùy từng cơ sở đối tác)'],
    suitableFor: ['Mọi du khách', 'Gia đình', 'Khách tìm mua đặc sản làm quà'],
    needsConfirmation: ['Địa chỉ cơ sở uy tín cụ thể', 'Lịch hoạt động và hạn sử dụng sản phẩm tươi'],
    galleryCaptions: [
      'Không gian trưng bày bánh sữa, chè và mật ong đặc sản Ba Vì',
      'Các sản phẩm nông sản chế biến và OCOP mang đậm bản sắc vùng núi Tản',
      'Trải nghiệm chọn quà đặc sản ở chặng cuối hành trình',
    ],
    locationNote: 'Nhóm cơ sở nằm dọc các trục du lịch chính tại Ba Vì - xác nhận điểm dừng cụ thể.',
    relatedDestinationIds: ['D15', 'D13', 'D14', 'D20'],
    season: 'Quanh năm',
    difficulty: 'easy',
    requiresPartnerConfirmation: true,
    verificationStatus: 'pending',
  },
  D20: {
    tagline: 'Nhóm dịch vụ resort sinh thái, homestay và villa riêng tư giữa vùng đồi núi Ba Vì',
    shortIntro:
      'Đánh thức ngày mới giữa tiếng chim rừng hoặc tận hưởng góc nhỏ riêng tư tại homestay, villa và khu nghỉ dưỡng sinh thái gần gũi với thiên nhiên Ba Vì.',
    storyParagraphs: [
      'Nhóm lưu trú và nghỉ dưỡng (D20) bao gồm cả các resort nghỉ dưỡng sinh thái tiện nghi lẫn hệ thống homestay, nhà gỗ sân vườn và villa dành cho gia đình, nhóm bạn trong các chuyến đi 2 ngày 1 đêm đến 4 ngày 3 đêm (như BV08, BV24, BV25, BV30).',
      'Tùy quy mô đoàn và ngân sách, cần xác nhận trước loại phòng hoặc villa nguyên căn, tiện ích chung, chính sách ăn uống và phụ thu cuối tuần với từng cơ sở cụ thể.',
    ],
    durationLabel: '1–3 ngày',
    topicLabel: 'Nghỉ dưỡng',
    ctaLabel: 'Khám phá nơi lưu trú',
    mood: 'lake',
    highlights: [
      'Đáp ứng linh hoạt từ kỳ nghỉ riêng tư cho cặp đôi đến villa nguyên căn cho nhóm đông.',
      'Phục vụ trọng tâm cho các hành trình lưu trú 2N1Đ, 3N2Đ và khung 4N3Đ (BV30).',
    ],
    experiences: [
      'Nghỉ dưỡng sinh thái giữa không gian xanh hướng núi hoặc ven suối',
      'Sinh hoạt gia đình, bữa tiệc sân vườn và nghỉ ngơi nhịp sống chậm tại homestay/villa',
    ],
    facilities: ['Phòng nghỉ sinh thái, sân vườn, không gian sinh hoạt chung (theo từng cơ sở)'],
    suitableFor: ['Cặp đôi', 'Gia đình nhiều thế hệ', 'Nhóm bạn', 'Đoàn công ty'],
    needsConfirmation: ['Tên khu nghỉ dưỡng hoặc homestay/villa cụ thể', 'Loại phòng, sức chứa tối đa và giá cuối tuần/ngày thường', 'Tiện ích ăn uống và chính sách phụ thu'],
    galleryCaptions: [
      'Khu nghỉ dưỡng sinh thái ẩn mình giữa thảm xanh núi rừng Ba Vì',
      'Homestay nhà gỗ và villa sân vườn ấm cúng cho gia đình, nhóm bạn',
      'Không gian thư thái đón ánh nắng sớm vùng đồi Ba Vì',
    ],
    locationNote: 'Nhóm cơ sở lưu trú phân bố tại nhiều khu vực Ba Vì - chỉ cung cấp chỉ đường và đặt phòng sau khi xác nhận cơ sở.',
    relatedDestinationIds: ['D08', 'D18', 'D17', 'D13'],
    season: 'Quanh năm',
    difficulty: 'easy',
    reservationRequired: true,
    requiresPartnerConfirmation: true,
    editorialFeatured: true,
    verificationStatus: 'pending',
  },
};

/**
 * Verified client photography mapped per canonical destination ID (D01–D20).
 * Keeps unconfirmed slots (`D02`, `D03`, `D16`, `D19`) on curated editorial fallback artwork.
 */
const DESTINATION_GALLERY_MEDIA: Partial<
  Record<DestinationId, ReadonlyArray<{ path: string; label?: string; caption?: string }>>
> = {
  D01: [
    {
      path: 'assets/images/destinations/vuon-quoc-gia-ba-vi.webp',
      caption: 'Biển mây và cánh rừng đại ngàn nhìn từ đỉnh núi trong Vườn quốc gia Ba Vì.',
    },
    {
      path: 'assets/images/news/bai-4-img-2.jpg',
      caption: 'Cung đường xuyên rừng uốn lượn bên trong Vườn quốc gia Ba Vì.',
    },
    {
      path: 'assets/images/news/bai-1-img-4.png',
      caption: 'Những tầng mây trắng đan xen cùng sắc xanh núi rừng Ba Vì.',
    },
  ],
  D02: [
    {
      path: 'assets/images/destinations/rung-thong-cot-400m.jpg',
      caption: 'Rừng thông tại khu vực cốt 400 m thuộc Vườn quốc gia Ba Vì (Nguồn ảnh: Cùng Phượt).',
    },
  ],
  D03: [
    {
      path: 'assets/images/destinations/rung-hoa-da-quy.jpg',
      caption: 'Đường hoa dã quỳ nở rộ vào mùa thu tại Vườn quốc gia Ba Vì (Nguồn ảnh: Vườn quốc gia Ba Vì).',
    },
    {
      path: 'assets/images/destinations/rung-hoa-da-quy-02.jpg',
      caption: 'Du khách tham quan và chụp ảnh mùa hoa dã quỳ (Nguồn ảnh: Vườn quốc gia Ba Vì).',
    },
  ],
  D04: [
    {
      path: 'assets/images/destinations/nha-tho-co.jpg',
      caption: 'Dấu tích tường đá rêu phong của Nhà thờ cổ giữa rừng thông Ba Vì.',
    },
    {
      path: 'assets/images/destinations/nha-tho-co-02.avif',
      caption: 'Góc nhìn kiến trúc cổ kính phủ xanh giữa không gian núi rừng.',
    },
  ],
  D05: [
    {
      path: 'assets/images/destinations/thien-son-suoi-nga.webp',
      caption: 'Thác nước và cảnh quan núi rừng tại Thiên Sơn - Suối Ngà.',
    },
  ],
  D06: [
    {
      path: 'assets/images/destinations/khoang-xanh-suoi-tien.webp',
      caption: 'Không gian thác suối tự nhiên tại Khoang Xanh - Suối Tiên.',
    },
  ],
  D07: [
    {
      path: 'assets/images/destinations/ao-vua.webp',
      caption: 'Cảnh quan vui chơi và thiên nhiên tại Khu du lịch Ao Vua.',
    },
  ],
  D08: [
    {
      path: 'assets/images/destinations/ho-suoi-hai.jpg',
      caption: 'Mặt hồ Suối Hai rộng lớn với các đảo xanh dưới chân núi Ba Vì.',
    },
  ],
  D09: [
    {
      path: 'assets/images/destinations/k9-da-chong.webp',
      caption: 'Không gian di tích lịch sử K9 - Đá Chông giữa rừng cây xanh mát.',
    },
    {
      path: 'assets/images/destinations/k9-da-chong-02.jpg',
      caption: 'Góc nhìn cảnh quan bên trong Khu di tích K9 - Đá Chông.',
    },
  ],
  D10: [
    {
      path: 'assets/images/destinations/den-thuong.jpg',
      caption: 'Cổng đền Thượng giữa rừng trên núi Tản Viên.',
    },
    {
      path: 'assets/images/destinations/den-thuong-02.jpg',
      caption: 'Ngôi đền tựa vách núi đá giữa không gian đại ngàn Ba Vì.',
    },
  ],
  D11: [
    {
      path: 'assets/images/destinations/den-trung.jpg',
      caption: 'Kiến trúc cổ kính tại Đền Trung trên sườn núi Ba Vì.',
    },
    {
      path: 'assets/images/destinations/den-trung-02.jpg',
      caption: 'Không gian thờ tự uy nghiêm giữa rừng cây tại Đền Trung.',
    },
  ],
  D12: [
    {
      path: 'assets/images/destinations/den-ha.webp',
      caption: 'Sân và điện thờ tại Đền Hạ.',
    },
    {
      path: 'assets/images/destinations/den-ha-02.jpg',
      caption: 'Lễ hội tại khuôn viên Đền Hạ dưới chân núi Tản.',
    },
  ],
  D13: [
    {
      path: 'assets/images/destinations/doi-che-ba-trai.jpg',
      caption: 'Những triền chè xanh uốn lượn tại Đồi chè Ba Trại.',
    },
    {
      path: 'assets/images/destinations/doi-che-ba-trai-02.jpg',
      caption: 'Góc nhìn toàn cảnh vùng đồi chè xanh mướt Ba Trại.',
    },
    {
      path: 'assets/images/destinations/hai-che-thuong-tra.jpg',
      caption: 'Trải nghiệm hái chè và thưởng trà cùng người dân địa phương.',
    },
  ],
  D14: [
    {
      path: 'assets/images/destinations/ban-mien.jpg',
      caption: 'Không gian cộng đồng và văn hóa người Dao tại Bản Miền.',
    },
    {
      path: 'assets/images/news/bai-4-img-3.jpg',
      caption: 'Du khách tìm hiểu nghề thuốc Nam truyền thống của đồng bào Dao tại Bản Miền.',
    },
  ],
  D15: [
    {
      path: 'assets/images/destinations/trang-trai-bo-sua.jpg',
      caption: 'Đàn bò trên đồng cỏ tại nhóm trang trại bò sữa Ba Vì (cần xác nhận cơ sở cụ thể).',
    },
  ],
  D16: [
    {
      path: 'assets/images/destinations/nong-trai-trai-nghiem.webp',
      caption: 'Hoạt động trải nghiệm bắt cá tại nông trại tham khảo ở Ba Vì (không phải xác nhận đối tác · Nguồn ảnh: Kim Thoa / Người Đưa Tin).',
    },
  ],
  D17: [
    {
      path: 'assets/images/destinations/cam-trai-da-ngoai.jpg',
      caption: 'Không gian cắm trại và dã ngoại giữa thiên nhiên Ba Vì.',
    },
    {
      path: 'assets/images/destinations/cam-trai-da-ngoai-02.jpg',
      caption: 'Hoạt động dã ngoại ngoài trời dành cho nhóm bạn và gia đình.',
    },
  ],
  D18: [
    {
      path: 'assets/images/destinations/tam-la-thuoc-nguoi-dao.jpg',
      caption: 'Bản sắc văn hóa cộng đồng người Dao gắn với trải nghiệm tắm lá thuốc cổ truyền.',
    },
    {
      path: 'assets/images/shop/duoc-lieu-ba-vi-01.jpg',
      caption: 'Sản phẩm lá tắm thảo dược truyền thống người Dao (cần xác nhận cơ sở cụ thể).',
    },
    {
      path: 'assets/images/shop/duoc-lieu-ba-vi-02.jpg',
      caption: 'Công đoạn sơ chế thảo dược truyền thống của đồng bào Dao.',
    },
  ],
  D19: [
    {
      path: 'assets/images/destinations/co-so-gioi-thieu-dac-san.jpg',
      caption: 'Ảnh trưng bày đặc sản Ba Vì tại sự kiện OCOP (không phải ảnh mặt tiền cơ sở · Nguồn ảnh: COBOVAMILK / Cổng TTĐT xã Suối Hai).',
    },
    {
      path: 'assets/images/shop/con-bo-vang-ba-vi-ocop.jpg',
      caption: 'Gian trưng bày sản phẩm sữa OCOP Ba Vì tham khảo tại sự kiện (Nguồn ảnh: COBOVAMILK / Cổng TTĐT xã Suối Hai).',
    },
  ],
  D20: [
    {
      path: 'assets/images/destinations/resort-sinh-thai.webp',
      caption: 'Không gian nghỉ dưỡng sinh thái tại vùng đồi núi Ba Vì (cần xác nhận cơ sở cụ thể).',
    },
    {
      path: 'assets/images/destinations/melia-ba-vi.webp',
      caption: 'Hình ảnh tham khảo khu nghỉ dưỡng giữa rừng Ba Vì (cần xác nhận đối tác).',
    },
    {
      path: 'assets/images/destinations/melia-ba-vi-02.webp',
      caption: 'Cảnh quan lưu trú sinh thái tham khảo (cần xác nhận đối tác).',
    },
    {
      path: 'assets/images/destinations/homestay-villa.avif',
      caption: 'Không gian homestay và villa sân vườn tham khảo tại Ba Vì.',
    },
    {
      path: 'assets/images/destinations/homestay-villa-02.jpg',
      caption: 'Góc lưu trú homestay/villa dành cho gia đình và nhóm bạn.',
    },
    {
      path: 'assets/images/destinations/homestay-villa-03.avif',
      caption: 'Thiết kế lưu trú gần gũi với thiên nhiên Ba Vì.',
    },
    {
      path: 'assets/images/destinations/resort-sinh-thai-02.jpg',
      caption: 'Không gian nghỉ dưỡng xanh tham khảo tại Ba Vì.',
    },
    {
      path: 'assets/images/destinations/resort-sinh-thai-03.jpg',
      caption: 'Hồ bơi ngoài trời khu nghỉ dưỡng tham khảo (cần xác nhận cơ sở cụ thể).',
    },
  ],
};

export const EXPLORE_DESTINATIONS: readonly ExploreDestination[] = DESTINATION_REGISTRY.map(
  (identity) => {
    const seed = DESTINATION_SEEDS[identity.id];
    const slot = getDestinationAssetSlot(identity.id);
    const baseCategory = identity.category;

    return {
      id: identity.id,
      slug: identity.slug,
      name: identity.name,
      category: baseCategory,
      kind: identity.kind,
      parent_id: identity.parentId,
      stampId: identity.stampId as StampId | undefined,
      description: seed.shortIntro,
      image_url: slot.src ?? undefined,
      assets: {
        cover: slot.src ?? undefined,
        alt: slot.alt,
      },
      opening_hours: undefined,
      last_entry: undefined,
      adult_price: seed.adultPrice,
      child_price: undefined,
      student_price: undefined,
      parking_fee: seed.parkingFee,
      experiences: seed.experiences,
      facilities: seed.facilities,
      suitable_for: seed.suitableFor,
      difficulty: seed.difficulty,
      accessibility: seed.accessibility,
      season: seed.season,
      rain_fallback: seed.rainFallback,
      reservation_required: seed.reservationRequired,
      qr_available: identity.qrAvailable,
      verification_status: seed.verificationStatus ?? 'pending',
      tagline: seed.tagline,
      shortIntro: seed.shortIntro,
      storyParagraphs: seed.storyParagraphs,
      durationLabel: seed.durationLabel,
      topicLabel: seed.topicLabel,
      ctaLabel: seed.ctaLabel,
      mood: seed.mood,
      assetSlotId: slot.id,
      galleryItems: (() => {
        const mediaEntries = DESTINATION_GALLERY_MEDIA[identity.id];
        const photos = (mediaEntries ?? []).map((entry, idx) => ({
          id: `${identity.id}-gallery-${idx + 1}`,
          label: entry.label ?? `${identity.name} - Ảnh 0${idx + 1}`,
          caption: entry.caption ?? seed.galleryCaptions[idx] ?? seed.shortIntro,
          path: entry.path,
          mood: seed.mood,
        }));
        const coverIndex = photos.findIndex((photo) => photo.path === slot.src);
        if (coverIndex > 0) {
          const [cover] = photos.splice(coverIndex, 1);
          photos.unshift(cover);
        } else if (slot.src && coverIndex === -1) {
          photos.unshift({
            id: `${identity.id}-cover`,
            label: slot.alt,
            caption: seed.shortIntro,
            path: slot.src,
            mood: seed.mood,
          });
        }
        if (photos.length) return photos;
        return seed.galleryCaptions.map((caption, idx) => ({
          id: `${identity.id}-gallery-${idx + 1}`,
          label: `${identity.name} - Ảnh minh họa 0${idx + 1}`,
          caption,
          path: null,
          mood: seed.mood,
        }));
      })(),
      highlights: seed.highlights,
      needsConfirmation: seed.needsConfirmation,
      feeNote: seed.feeNote,
      locationNote: seed.locationNote,
      relatedDestinationIds: seed.relatedDestinationIds,
      editorialFeatured: seed.editorialFeatured,
      requiresPartnerConfirmation: identity.requiresPartnerConfirmation ?? seed.requiresPartnerConfirmation,
      seasonal: seed.seasonal,
    };
  },
);

export const EXPLORE_DESTINATION_BY_ID: Readonly<Record<DestinationId, ExploreDestination>> =
  EXPLORE_DESTINATIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<DestinationId, ExploreDestination>,
  );

/**
 * Strips Vietnamese diacritics (including `đ`/`Đ` -> `d`) and normalizes whitespace
 * for reliable accented & unaccented client-side search.
 */
export function normalizeVietnameseText(value: string): string {
  return value
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterDestinations(
  list: readonly ExploreDestination[],
  criteria: ExploreFilterCriteria,
): ExploreDestination[] {
  const normalizedQuery = normalizeVietnameseText(criteria.query ?? '');
  const favSet = criteria.favoriteIds ? new Set(criteria.favoriteIds) : null;

  return list.filter((item) => {
    if (criteria.category && criteria.category !== 'all' && item.category !== criteria.category) {
      return false;
    }
    if (criteria.kind && criteria.kind !== 'all' && item.kind !== criteria.kind) {
      return false;
    }
    if (criteria.stampOnly && !item.stampId) {
      return false;
    }
    if (criteria.savedOnly && (!favSet || !favSet.has(item.id))) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = normalizeVietnameseText(
        [
          item.id,
          item.name,
          item.tagline,
          item.shortIntro,
          item.topicLabel,
          CATEGORY_LABELS[item.category],
          ...(item.experiences ?? []),
        ].join(' '),
      );
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function findDestinationBySlugOrId(slugOrId?: string): ExploreDestination | undefined {
  if (!slugOrId) return undefined;
  const trimmed = decodeURIComponent(slugOrId).trim();
  if (!trimmed) return undefined;
  const upper = trimmed.toUpperCase();
  if (upper in DESTINATION_BY_ID) {
    return EXPLORE_DESTINATION_BY_ID[upper as DestinationId];
  }
  const lower = trimmed.toLowerCase();
  return EXPLORE_DESTINATIONS.find((d) => d.slug.toLowerCase() === lower);
}

export function getChildDestinations(parentId: DestinationId): ExploreDestination[] {
  return EXPLORE_DESTINATIONS.filter((d) => d.parent_id === parentId);
}

export function getRelatedDestinations(destination: ExploreDestination): ExploreDestination[] {
  return destination.relatedDestinationIds
    .map((id) => EXPLORE_DESTINATION_BY_ID[id])
    .filter((item): item is ExploreDestination => Boolean(item) && item.id !== destination.id);
}

export function getStampForDestination(destinationId: DestinationId): Stamp | undefined {
  return STAMP_REGISTRY.find((stamp) => stamp.destinationId === destinationId);
}

/**
 * Computes deduplicated entrance gate fee summary using shared `resolveEffectiveFeeDestinationIds`
 * so visiting D01 along with D02/D03/D04 never double-counts the National Park gate ticket.
 */
export function calculateEntranceFeeSummary(ids: readonly DestinationId[]): EntranceFeeSummary {
  const effectiveEntranceIds = resolveEffectiveFeeDestinationIds(ids);
  const parentCoveredIds = ids.filter((id) => {
    const item = EXPLORE_DESTINATION_BY_ID[id];
    return Boolean(item?.parent_id && effectiveEntranceIds.includes(item.parent_id));
  });

  let estimatedEntranceTotal = 0;
  let hasUnconfirmedEntranceFees = false;

  for (const id of effectiveEntranceIds) {
    const dest = EXPLORE_DESTINATION_BY_ID[id];
    if (!dest) continue;
    if (typeof dest.adult_price === 'number') {
      estimatedEntranceTotal += dest.adult_price;
    } else {
      hasUnconfirmedEntranceFees = true;
    }
  }

  return {
    effectiveEntranceIds,
    parentCoveredIds,
    estimatedEntranceTotal,
    hasUnconfirmedEntranceFees,
  };
}
