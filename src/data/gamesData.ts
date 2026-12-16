import { CONFIRMED_GAME_IDS, GAME_DEFINITIONS } from '../constants';
import type { DestinationId, GameId, XuAmount } from '../types';

export const BAVI_QUIZ_SECONDS_PER_QUESTION = 10;
export const LANDMARK_GUESS_SECONDS_PER_QUESTION = 15;
export const BAVI_FARM_DURATION_SECONDS = 45;

export interface QuizQuestion {
  id: string;
  question: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const BAVI_QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Ba Vì nằm ở phía nào của Hà Nội?',
    options: ['Phía Bắc', 'Phía Tây', 'Phía Đông', 'Phía Nam'],
    correctIndex: 1,
    explanation: 'Ba Vì nằm cách trung tâm Hà Nội khoảng 60 km về phía Tây.',
  },
  {
    id: 'q2',
    question: 'Loài hoa nào thường tạo nên sắc vàng đặc trưng tại Ba Vì vào cuối năm?',
    options: ['Hoa ban', 'Hoa đào', 'Hoa dã quỳ', 'Hoa tam giác mạch'],
    correctIndex: 2,
    explanation: 'Sắc vàng rực rỡ của hoa dã quỳ là dấu ấn quen thuộc ở Ba Vì mỗi dịp cuối năm.',
  },
  {
    id: 'q3',
    question: 'Truyền thuyết nào gắn liền với núi Tản Viên?',
    options: [
      'Thánh Gióng',
      'Sơn Tinh - Thủy Tinh',
      'Sự tích Hồ Gươm',
      'Chử Đồng Tử - Tiên Dung',
    ],
    correctIndex: 1,
    explanation: 'Núi Tản Viên gắn liền với truyền thuyết Sơn Tinh - Thủy Tinh và Đức Thánh Tản.',
  },
  {
    id: 'q4',
    question: 'Ba Trại nổi tiếng với loại nông sản nào?',
    options: ['Cà phê', 'Chè', 'Hồ tiêu', 'Ca cao'],
    correctIndex: 1,
    explanation: 'Những đồi chè xanh mướt ở Ba Trại nổi tiếng với hương thơm tự nhiên và hậu ngọt.',
  },
  {
    id: 'q5',
    question: 'Cộng đồng nào tại bản Miền nổi tiếng với nghề thuốc Nam truyền thống?',
    options: ['Người Chăm', 'Người Ê Đê', 'Người Dao', 'Người Khmer'],
    correctIndex: 2,
    explanation: 'Đồng bào Dao Quần Chẹt tại bản Miền lưu giữ tri thức cây thuốc Nam qua nhiều thế hệ.',
  },
  {
    id: 'q6',
    question: 'Khu di tích K9 - Đá Chông gắn liền với nhân vật lịch sử nào?',
    options: ['Chủ tịch Hồ Chí Minh', 'Vua Quang Trung', 'Vua Lý Thái Tổ', 'Trần Hưng Đạo'],
    correctIndex: 0,
    explanation: 'Khu di tích K9 - Đá Chông gắn liền với Chủ tịch Hồ Chí Minh và dấu ấn lịch sử cách mạng.',
  },
  {
    id: 'q7',
    question: 'Sản phẩm nào sau đây là đặc sản quen thuộc của Ba Vì?',
    options: [
      'Bánh đậu xanh Hải Dương',
      'Bánh pía Sóc Trăng',
      'Bánh cáy Thái Bình',
      'Bánh sữa Ba Vì',
    ],
    correctIndex: 3,
    explanation: 'Bánh sữa Ba Vì được làm từ nguồn sữa bò tươi địa phương và là món quà quen thuộc.',
  },
  {
    id: 'q8',
    question: 'Cụm di tích nào gắn với tín ngưỡng thờ Tản Viên Sơn Thánh tại Ba Vì?',
    options: [
      'Đền Thượng - Đền Trung - Đền Hạ',
      'Đền Ngọc Sơn - Tháp Bút',
      'Đền Quán Thánh - Chùa Trấn Quốc',
      'Văn Miếu - Quốc Tử Giám',
    ],
    correctIndex: 0,
    explanation: 'Cụm di tích Đền Thượng - Đền Trung - Đền Hạ gắn liền với tục thờ Tản Viên Sơn Thánh.',
  },
  {
    id: 'q9',
    question: 'Hồ nước nào sau đây thuộc khu vực Ba Vì?',
    options: ['Hồ Tuyền Lâm', 'Hồ Ba Bể', 'Hồ Suối Hai', 'Hồ Tây'],
    correctIndex: 2,
    explanation: 'Hồ Suối Hai là hồ nước rộng lớn dưới chân núi Ba Vì với nhiều hòn đảo xanh.',
  },
  {
    id: 'q10',
    question: 'Hành động nào phù hợp với tinh thần du lịch xanh?',
    options: [
      'Hái hoa mang về làm kỷ niệm',
      'Mang theo bình nước cá nhân',
      'Xả rác tại khu vực dã ngoại',
      'Đi vào những tuyến đường bị cấm',
    ],
    correctIndex: 1,
    explanation: 'Mang theo bình nước cá nhân giúp giảm rác thải nhựa dùng một lần khi đi du lịch.',
  },
] as const;

export function calculateBaviQuizReward(correctCount: number): XuAmount {
  const safe = Math.max(0, Math.floor(correctCount));
  if (safe >= 10) return 25;
  if (safe === 9) return 20;
  if (safe >= 7) return 15;
  return 0;
}

export type LandmarkSceneId = 'church' | 'tea-hill' | 'pine-forest' | 'lake' | 'herb-village';

export interface LandmarkQuestion {
  id: string;
  destinationId: DestinationId;
  sceneId: LandmarkSceneId;
  clueText: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  fact: string;
}

export const LANDMARK_GUESS_QUESTIONS: readonly LandmarkQuestion[] = [
  {
    id: 'lg1',
    destinationId: 'D04',
    sceneId: 'church',
    clueText: 'Bức tường đá phủ rêu, vòm cửa cổ',
    options: ['Nhà thờ cổ Ba Vì', 'Đền Thượng', 'Khu di tích K9 – Đá Chông', 'Đền Hạ'],
    correctIndex: 0,
    fact: 'Nhà thờ cổ Ba Vì mang dấu tích kiến trúc Pháp phủ rêu phong giữa núi rừng.',
  },
  {
    id: 'lg2',
    destinationId: 'D13',
    sceneId: 'tea-hill',
    clueText: 'Những luống chè uốn quanh triền đồi',
    options: ['Vườn quốc gia Ba Vì', 'Đồi chè Ba Trại', 'Trang trại bò sữa', 'Bản Miền'],
    correctIndex: 1,
    fact: 'Đồi chè Ba Trại nổi bật với các triền chè xanh uốn lượn dưới chân núi Tản.',
  },
  {
    id: 'lg3',
    destinationId: 'D02',
    sceneId: 'pine-forest',
    clueText: 'Rừng thông và thảm lá khô',
    options: ['Ao Vua', 'Hồ Suối Hai', 'Khu rừng thông cốt 400 m', 'Đền Trung'],
    correctIndex: 2,
    fact: 'Rừng thông cốt 400 m nằm trong Vườn quốc gia Ba Vì, điểm dừng chân dã ngoại quen thuộc.',
  },
  {
    id: 'lg4',
    destinationId: 'D08',
    sceneId: 'lake',
    clueText: 'Mặt hồ rộng với các đảo nhỏ',
    options: ['Thiên Sơn – Suối Ngà', 'Khoang Xanh – Suối Tiên', 'Đồi chè Ba Trại', 'Hồ Suối Hai'],
    correctIndex: 3,
    fact: 'Hồ Suối Hai có mặt nước rộng khoáng đạt cùng nhiều hòn đảo xanh soi bóng núi Ba Vì.',
  },
  {
    id: 'lg5',
    destinationId: 'D14',
    sceneId: 'herb-village',
    clueText: 'Vườn dược liệu và người dân địa phương',
    options: ['Bản Miền', 'Khu du lịch Ao Vua', 'Nhà thờ cổ Ba Vì', 'Rừng hoa dã quỳ'],
    correctIndex: 0,
    fact: 'Bản Miền là nơi cộng đồng người Dao Quần Chẹt lưu giữ vườn dược liệu và nghề thuốc Nam.',
  },
] as const;

export function calculateLandmarkGuessReward(correctCount: number): XuAmount {
  const safe = Math.max(0, Math.floor(correctCount));
  if (safe >= 5) return 20;
  if (safe === 4) return 15;
  if (safe === 3) return 10;
  return 0;
}

export interface FarmItemDefinition {
  id: string;
  label: string;
  points: number;
  kind: 'product' | 'hazard';
  weight: number;
  accentColor: string;
  badgeText: string;
}

export const FARM_ITEMS: readonly FarmItemDefinition[] = [
  {
    id: 'tea-bud',
    label: 'Búp chè',
    points: 5,
    kind: 'product',
    weight: 22,
    accentColor: '#64845B',
    badgeText: '+5',
  },
  {
    id: 'milk-bottle',
    label: 'Chai sữa',
    points: 10,
    kind: 'product',
    weight: 16,
    accentColor: '#123D30',
    badgeText: '+10',
  },
  {
    id: 'milk-cake',
    label: 'Bánh sữa',
    points: 10,
    kind: 'product',
    weight: 16,
    accentColor: '#E1B54B',
    badgeText: '+10',
  },
  {
    id: 'yogurt-jar',
    label: 'Hũ sữa chua',
    points: 10,
    kind: 'product',
    weight: 14,
    accentColor: '#8AA382',
    badgeText: '+10',
  },
  {
    id: 'honey-jar',
    label: 'Lọ mật ong',
    points: 15,
    kind: 'product',
    weight: 10,
    accentColor: '#9A7218',
    badgeText: '+15',
  },
  {
    id: 'gift-basket',
    label: 'Giỏ quà đặc biệt',
    points: 20,
    kind: 'product',
    weight: 6,
    accentColor: '#1B5241',
    badgeText: '+20',
  },
  {
    id: 'plastic-bag',
    label: 'Túi nilon',
    points: -5,
    kind: 'hazard',
    weight: 9,
    accentColor: '#667166',
    badgeText: '-5',
  },
  {
    id: 'trash',
    label: 'Rác thải',
    points: -10,
    kind: 'hazard',
    weight: 7,
    accentColor: '#202820',
    badgeText: '-10',
  },
] as const;

export function calculateBaviFarmReward(gamePoints: number): XuAmount {
  const safe = Math.floor(gamePoints);
  if (safe >= 150) return 25;
  if (safe >= 100) return 15;
  if (safe >= 50) return 10;
  return 0;
}

export function calculateGameReward(
  gameId: GameId,
  score: number,
): { earnedReward: XuAmount; completed: boolean } {
  let earnedReward: XuAmount = 0;
  switch (gameId) {
    case 'bavi-quiz':
      earnedReward = calculateBaviQuizReward(score);
      break;
    case 'landmark-guess':
      earnedReward = calculateLandmarkGuessReward(score);
      break;
    case 'bavi-farm':
      earnedReward = calculateBaviFarmReward(score);
      break;
  }
  return {
    earnedReward,
    completed: earnedReward > 0,
  };
}

export function getConfirmedGamesMetadata() {
  return GAME_DEFINITIONS.filter((g) => CONFIRMED_GAME_IDS.includes(g.id));
}
