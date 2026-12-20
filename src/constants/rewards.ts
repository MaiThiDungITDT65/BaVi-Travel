import type {
  GameDefinition,
  GameId,
  JourneyScoreBreakdown,
  LuckyBlessing,
  PassportLevel,
  VoucherId,
} from '../types';

export const CHECK_IN_REWARDS = {
  QR_CHECK_IN_XU: 30,
  FIRST_PHOTO_XU: 5,
  FIRST_FEEDBACK_XU: 5,
  MAX_PER_PLACE_XU: 40,
  TOTAL_STAMPS: 12,
  MAX_ALL_PLACES_XU: 480,
} as const;

export interface PassportMilestoneRule {
  level: PassportLevel;
  title: string;
  requiredStamps: number;
  bonusXu: number;
  luckyTurnsGranted: number;
}

export const PASSPORT_MILESTONES: readonly PassportMilestoneRule[] = [
  { level: 1, title: 'Người khởi hành', requiredStamps: 0, bonusXu: 10, luckyTurnsGranted: 0 },
  { level: 2, title: 'Người khám phá', requiredStamps: 3, bonusXu: 20, luckyTurnsGranted: 1 },
  { level: 3, title: 'Nhà du hành', requiredStamps: 6, bonusXu: 40, luckyTurnsGranted: 2 },
  { level: 4, title: 'Bạn thân Ba Vì', requiredStamps: 9, bonusXu: 60, luckyTurnsGranted: 3 },
  { level: 5, title: 'Đại sứ Ba Vì', requiredStamps: 12, bonusXu: 100, luckyTurnsGranted: 4 },
] as const;

/** Strictly 3 confirmed games (Phase 03.1). Do not add a 4th game. */
export const CONFIRMED_GAME_IDS: readonly GameId[] = [
  'bavi-quiz',
  'landmark-guess',
  'bavi-farm',
] as const;

export const GAME_DEFINITIONS: readonly GameDefinition[] = [
  {
    id: 'bavi-quiz',
    title: 'Bạn hiểu Ba Vì đến đâu?',
    subtitle: 'Thử tài am hiểu miền đất núi Tản',
    maxRewardXu: 25,
    firstCompletionLuckyTurn: 1,
  },
  {
    id: 'landmark-guess',
    title: 'Nhìn hình đoán địa danh',
    subtitle: 'Ba Vì trong mắt bạn',
    maxRewardXu: 20,
    firstCompletionLuckyTurn: 1,
  },
  {
    id: 'bavi-farm',
    title: 'Nông trại Ba Vì',
    subtitle: 'Một ngày thu hoạch nông sản',
    maxRewardXu: 25,
    firstCompletionLuckyTurn: 1,
  },
] as const;

/** Confirmed Phase 03.1 rules for Hái lộc & NV20. */
export const LUCKY_TREE_RULES = {
  XU_PER_PICK: 10,
  MAX_DAILY_PICKS: 25,
  NV20_TARGET_DAILY_PICKS: 20,
  NV20_BONUS_XU: 250,
  NV20_MAX_CLAIMS_PER_DAY: 1,
  AUTO_GRANT_DAILY_TURNS: false,
} as const;

export const LUCKY_BLESSINGS: readonly LuckyBlessing[] = [
  {
    id: 'loc-binh-an',
    symbolName: 'Lá chè',
    title: 'Lộc bình an',
    greeting: 'Chúc bạn luôn tìm được những phút giây bình yên giữa cuộc sống bận rộn.',
  },
  {
    id: 'loc-may-man',
    symbolName: 'Hoa dã quỳ',
    title: 'Lộc may mắn',
    greeting: 'Chúc những chuyến đi sắp tới của bạn luôn ngập tràn sắc nắng.',
  },
  {
    id: 'loc-suc-khoe',
    symbolName: 'Quả thông',
    title: 'Lộc sức khỏe',
    greeting: 'Chúc bạn luôn tràn đầy năng lượng để khám phá những miền đất mới.',
  },
  {
    id: 'loc-khoi-dau',
    symbolName: 'Búp cây',
    title: 'Lộc khởi đầu',
    greeting: 'Mong những hành trình mới mang đến cho bạn thật nhiều điều bất ngờ.',
  },
  {
    id: 'loc-yeu-thuong',
    symbolName: 'Lá hình trái tim',
    title: 'Lộc yêu thương',
    greeting: 'Chúc bạn luôn có những người đồng hành tuyệt vời.',
  },
  {
    id: 'loc-nhu-y',
    symbolName: 'Lá vàng',
    title: 'Lộc như ý',
    greeting: 'Mong những điều bạn ấp ủ sớm trở thành hiện thực.',
  },
  {
    id: 'loc-hanh-phuc',
    symbolName: 'Bông hoa rừng',
    title: 'Lộc hạnh phúc',
    greeting: 'Chúc mỗi ngày của bạn đều có những niềm vui giản dị.',
  },
  {
    id: 'loc-tu-do',
    symbolName: 'Cánh bướm',
    title: 'Lộc tự do',
    greeting: 'Chúc bạn luôn đủ can đảm để theo đuổi những hành trình mình yêu thích.',
  },
] as const;

export const GREEN_TRAVEL_MISSION_REWARD = {
  LUCKY_TURNS: 2,
  BADGE_TITLE: 'Hành trình xanh',
} as const;

export const VOUCHER_DEFAULT_VALIDITY_DAYS = 30;

/** Canonical 20 voucher IDs V01–V20 defined in DRAFT WEBSITE.docx. */
export const VOUCHER_IDS: readonly VoucherId[] = [
  'V01',
  'V02',
  'V03',
  'V04',
  'V05',
  'V06',
  'V07',
  'V08',
  'V09',
  'V10',
  'V11',
  'V12',
  'V13',
  'V14',
  'V15',
  'V16',
  'V17',
  'V18',
  'V19',
  'V20',
] as const;

export const JOURNEY_SCORE_WEIGHTS: Readonly<JourneyScoreBreakdown> = {
  interests: 30,
  budget: 20,
  companion: 15,
  style: 10,
  route: 10,
  accommodation: 5,
  season: 5,
  newExperiences: 5,
} as const;

export const JOURNEY_MAX_RESULTS = 3;
