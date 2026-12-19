import type {
  CanonicalItineraryTemplateId,
  CompanionType,
  JourneyBudgetRange,
  JourneyExceptionMessage,
  JourneyQuestionDefinition,
  JourneyScoringCriterion,
  JourneySuggestDefaultRule,
  JourneyWeatherRule,
} from '../types';
import { JOURNEY_SCORE_WEIGHTS } from './rewards';

export const CANONICAL_ITINERARY_IDS: readonly CanonicalItineraryTemplateId[] = [
  'BV01', 'BV02', 'BV03', 'BV04', 'BV05', 'BV06', 'BV07', 'BV08', 'BV09', 'BV10',
  'BV11', 'BV12', 'BV13', 'BV14', 'BV15', 'BV16', 'BV17', 'BV18', 'BV19', 'BV20',
  'BV21', 'BV22', 'BV23', 'BV24', 'BV25', 'BV26', 'BV27', 'BV28', 'BV29', 'BV30',
] as const;

export const JOURNEY_COST_DISCLAIMER =
  'Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.';

export const JOURNEY_BUDGET_RANGES: readonly JourneyBudgetRange[] = [
  { tier: 'under-300k', label: 'Dưới 300.000đ/người', minPerPerson: 0, maxPerPerson: 299999 },
  { tier: '300k-500k', label: '300.000–500.000đ/người', minPerPerson: 300000, maxPerPerson: 500000 },
  { tier: '500k-1m', label: 'Trên 500.000 đến 1 triệu/người', minPerPerson: 500001, maxPerPerson: 1000000 },
  { tier: '1m-2m', label: 'Trên 1 đến 2 triệu/người', minPerPerson: 1000001, maxPerPerson: 2000000 },
  { tier: 'over-2m', label: 'Trên 2 triệu/người', minPerPerson: 2000001 },
  { tier: 'unspecified', label: 'Chưa xác định' },
] as const;

/**
 * 100-point internal reference rubric from the approved client Journey specification (Section 04).
 * Point weights are sourced directly from `JOURNEY_SCORE_WEIGHTS` to keep a single source of truth.
 */
export const JOURNEY_SCORING_CRITERIA: readonly JourneyScoringCriterion[] = [
  {
    key: 'interests',
    label: 'Sở thích',
    maxPoints: JOURNEY_SCORE_WEIGHTS.interests,
    description: 'Mức độ trùng khớp giữa sở thích du khách chọn và hoạt động chính của lịch trình.',
  },
  {
    key: 'budget',
    label: 'Ngân sách',
    maxPoints: JOURNEY_SCORE_WEIGHTS.budget,
    description: 'So sánh chi phí dự kiến/người với trần ngân sách (nếu có xác định).',
  },
  {
    key: 'companion',
    label: 'Người đồng hành',
    maxPoints: JOURNEY_SCORE_WEIGHTS.companion,
    description: 'Độ phù hợp theo quy mô và nhóm khách (một mình, cặp đôi, gia đình, bạn bè, trường học, doanh nghiệp).',
  },
  {
    key: 'style',
    label: 'Phong cách',
    maxPoints: JOURNEY_SCORE_WEIGHTS.style,
    description: 'Nhịp độ chuyến đi: thư thả, cân bằng, năng động hoặc tìm hiểu chuyên sâu.',
  },
  {
    key: 'route',
    label: 'Quãng đường hợp lý',
    maxPoints: JOURNEY_SCORE_WEIGHTS.route,
    description: 'Tính hợp lý của điểm xuất phát, phương tiện và số chặng di chuyển.',
  },
  {
    key: 'accommodation',
    label: 'Nơi lưu trú',
    maxPoints: JOURNEY_SCORE_WEIGHTS.accommodation,
    description: 'Không trừ điểm tiêu chí lưu trú cho các chuyến đi trong ngày hoặc nửa ngày.',
  },
  {
    key: 'season',
    label: 'Mùa du lịch',
    maxPoints: JOURNEY_SCORE_WEIGHTS.season,
    description: 'Độ phù hợp mùa vụ (đặc biệt với các lịch trình theo mùa như BV20 ngắm hoa dã quỳ).',
  },
  {
    key: 'newExperiences',
    label: 'Trải nghiệm mới',
    maxPoints: JOURNEY_SCORE_WEIGHTS.newExperiences,
    description: 'Chỉ xét lịch sử Hộ chiếu Ba Vì khi người dùng đồng ý rõ ràng.',
  },
] as const;

/**
 * Questionnaire structure from the approved client Journey specification (Section 02):
 * 6 core questions grouped into 3 steps + conditional overnight accommodation + optional revisit/accessibility.
 */
export const JOURNEY_QUESTIONNAIRE: readonly JourneyQuestionDefinition[] = [
  {
    id: 'duration',
    step: 1,
    stepTitle: 'Chuyến đi của bạn',
    prompt: 'Bạn có bao nhiêu thời gian?',
    helperText: 'Với nửa ngày, vui lòng chọn buổi sáng hoặc chiều. Từ 4 ngày trở lên, nhập rõ số ngày và số đêm.',
    required: true,
    options: [
      { value: 'half-day', label: 'Nửa ngày (sáng hoặc chiều)' },
      { value: 'one-day', label: '1 ngày' },
      { value: 'two-days', label: '2 ngày 1 đêm' },
      { value: 'three-days', label: '3 ngày 2 đêm' },
      { value: 'four-days', label: 'Từ 4 ngày (khung BV30 là 4 ngày 3 đêm)' },
    ],
  },
  {
    id: 'departure-origin',
    step: 1,
    stepTitle: 'Chuyến đi của bạn',
    prompt: 'Bạn khởi hành khi nào và từ đâu?',
    helperText: 'Chọn ngày hoặc “Chưa chốt ngày”. Ghi điểm đón và giờ cần về nếu có.',
    required: true,
    options: [
      { value: 'hanoi-center', label: 'Nội thành Hà Nội' },
      { value: 'bavi-area', label: 'Đang ở khu vực Ba Vì' },
      { value: 'other', label: 'Nơi khác' },
    ],
  },
  {
    id: 'companion',
    step: 1,
    stepTitle: 'Chuyến đi của bạn',
    prompt: 'Bạn đi cùng ai?',
    helperText: 'Nhập số người lớn và trẻ em, tính cả người phụ trách.',
    required: true,
    options: [
      { value: 'solo', label: 'Một mình' },
      { value: 'couple', label: 'Cặp đôi' },
      { value: 'family', label: 'Gia đình' },
      { value: 'friends', label: 'Nhóm bạn' },
      { value: 'school', label: 'Trường học' },
      { value: 'corporate', label: 'Doanh nghiệp hoặc tổ chức' },
    ],
  },
  {
    id: 'budget',
    step: 1,
    stepTitle: 'Chuyến đi của bạn',
    prompt: 'Bạn dự định chi bao nhiêu cho mỗi người?',
    helperText: 'Có thể nhập mức tối đa cụ thể hoặc chọn “Chưa xác định”.',
    required: true,
    options: JOURNEY_BUDGET_RANGES.map((b) => ({ value: b.tier, label: b.label })),
  },
  {
    id: 'interests',
    step: 2,
    stepTitle: 'Trải nghiệm bạn yêu thích',
    prompt: 'Bạn muốn làm gì nhất?',
    helperText: 'Chọn 1–3 mục hoặc chọn “Gợi ý giúp tôi”.',
    required: true,
    multiSelect: true,
    maxSelections: 3,
    options: [
      { value: 'nature', label: 'Thiên nhiên' },
      { value: 'heritage', label: 'Văn hóa, lịch sử và tâm linh' },
      { value: 'cuisine', label: 'Ẩm thực' },
      { value: 'photography', label: 'Chụp ảnh' },
      { value: 'agriculture-community', label: 'Nông nghiệp và cộng đồng' },
      { value: 'recreation-education', label: 'Vui chơi và giáo dục' },
      { value: 'outdoor-picnic', label: 'Vận động và dã ngoại' },
      { value: 'resort-wellness', label: 'Nghỉ dưỡng' },
      { value: 'suggest', label: 'Gợi ý giúp tôi' },
    ],
  },
  {
    id: 'style',
    step: 2,
    stepTitle: 'Trải nghiệm bạn yêu thích',
    prompt: 'Bạn thích nhịp đi nào?',
    required: true,
    options: [
      { value: 'relaxed', label: 'Thư thả' },
      { value: 'balanced', label: 'Cân bằng' },
      { value: 'active', label: 'Năng động' },
      { value: 'deep-dive', label: 'Tìm hiểu chuyên sâu' },
      { value: 'suggest', label: 'Gợi ý giúp tôi' },
    ],
  },
  {
    id: 'revisit',
    step: 2,
    stepTitle: 'Trải nghiệm bạn yêu thích',
    prompt: 'Bạn từng ghé nơi nào ở Ba Vì?',
    helperText: 'Không bắt buộc. Chỉ dùng lịch sử Hộ chiếu Ba Vì khi người dùng đồng ý rõ ràng.',
    required: false,
    options: [
      { value: 'first-time', label: 'Lần đầu đến Ba Vì' },
      { value: 'prefer-new', label: 'Ưu tiên điểm mới' },
      { value: 'want-revisit', label: 'Muốn quay lại' },
    ],
  },
  {
    id: 'transport',
    step: 3,
    stepTitle: 'Đi lại và nghỉ ngơi',
    prompt: 'Bạn muốn đi bằng gì?',
    required: true,
    options: [
      { value: 'motorbike', label: 'Xe máy' },
      { value: 'car', label: 'Ô tô cá nhân' },
      { value: 'bus-shuttle', label: 'Xe buýt và xe trung chuyển' },
      { value: 'rental-car', label: 'Ô tô thuê' },
      { value: 'tour-bus', label: 'Xe đoàn' },
      { value: 'suggest', label: 'Gợi ý giúp tôi' },
    ],
  },
  {
    id: 'accommodation',
    step: 3,
    stepTitle: 'Đi lại và nghỉ ngơi',
    prompt: 'Bạn muốn nghỉ ở đâu?',
    helperText: 'Chỉ hỏi khi lịch trình có lưu trú qua đêm.',
    required: false,
    conditionalOn: 'overnight',
    options: [
      { value: 'hotel', label: 'Khách sạn' },
      { value: 'homestay', label: 'Homestay' },
      { value: 'resort', label: 'Khu nghỉ dưỡng' },
      { value: 'villa', label: 'Villa' },
      { value: 'camping', label: 'Khu cắm trại' },
      { value: 'already-booked', label: 'Đã có chỗ ở (ghi vị trí)' },
      { value: 'suggest', label: 'Gợi ý giúp tôi' },
    ],
  },
  {
    id: 'special-requirements',
    step: 3,
    stepTitle: 'Đi lại và nghỉ ngơi',
    prompt: 'Có điều gì cần ưu tiên?',
    helperText: 'Đánh dấu điều bắt buộc, kể cả phương tiện hay điểm phải ghé.',
    required: false,
    multiSelect: true,
    options: [
      { value: 'limited-stairs', label: 'Hạn chế leo bậc' },
      { value: 'wheelchair-stroller', label: 'Lối đi cho xe lăn / xe đẩy' },
      { value: 'elderly', label: 'Phù hợp người cao tuổi' },
      { value: 'young-children', label: 'Có chỗ nghỉ cho trẻ' },
      { value: 'vegetarian', label: 'Ưu tiên ăn chay' },
      { value: 'eco-friendly', label: 'Ưu tiên du lịch xanh' },
    ],
  },
] as const;

export const JOURNEY_SUGGEST_DEFAULTS: readonly JourneySuggestDefaultRule[] = [
  { companion: 'solo', defaultFocus: 'Thiên nhiên, thư giãn, có thể tự sắp xếp giờ nghỉ.', referenceTemplateIds: ['BV16', 'BV21'] },
  { companion: 'couple', defaultFocus: 'Chụp ảnh, thưởng trà, nghỉ dưỡng.', referenceTemplateIds: ['BV02', 'BV08', 'BV24'] },
  { companion: 'family', defaultFocus: 'Vui chơi, trải nghiệm nông nghiệp, có giờ nghỉ.', referenceTemplateIds: ['BV14', 'BV05', 'BV26'] },
  { companion: 'friends', defaultFocus: 'Thiên nhiên, dã ngoại và hoạt động chung.', referenceTemplateIds: ['BV03', 'BV22', 'BV27'] },
  { companion: 'school', defaultFocus: 'Lịch sử, học tập ngoài trời, hoạt động có hướng dẫn.', referenceTemplateIds: ['BV06', 'BV23', 'BV29'] },
  { companion: 'corporate', defaultFocus: 'Gắn kết đội ngũ, hội họp và nghỉ dưỡng.', referenceTemplateIds: ['BV19', 'BV10', 'BV28'] },
] as const;

export const JOURNEY_EXCEPTION_MESSAGES: readonly JourneyExceptionMessage[] = [
  {
    type: 'missing-group-size',
    title: 'Thiếu số người',
    message: 'Bạn đi cùng bao nhiêu người? Hãy tính cả trẻ em và người phụ trách để chúng mình ước tính chi phí.',
    actions: ['Bổ sung số người'],
  },
  {
    type: 'missing-transport-cost',
    title: 'Chưa đủ thông tin',
    message: 'Mình chưa có giá xe cho nhóm của bạn. Bạn có thể xem lịch trình trước và kiểm tra lại chi phí di chuyển.',
    actions: ['Xem các khoản đã có'],
  },
  {
    type: 'budget-mismatch',
    title: 'Không khớp ngân sách',
    message: 'Chưa có mẫu đáp ứng đồng thời mức ngân sách, thời lượng, nơi lưu trú và phương tiện bạn đã chọn.',
    actions: ['Rút ngắn chuyến đi', 'Đổi chỗ ở', 'Đổi phương tiện', 'Sửa ngân sách'],
  },
  {
    type: 'no-match',
    title: 'Chưa có lịch phù hợp',
    message: 'Chúng mình chưa tìm được lịch phù hợp với các yêu cầu bắt buộc của bạn. Bạn có thể thử ngày khác hoặc xem lại lựa chọn.',
    actions: ['Đổi ngày', 'Xem lại'],
  },
  {
    type: 'over-four-days',
    title: 'Chuyến đi trên 4 ngày',
    message: 'BV30 là khung 4 ngày 3 đêm. Nếu đi lâu hơn, vui lòng bổ sung số ngày, số đêm và các điểm muốn ghé; chưa báo tổng khi thiếu chi phí những ngày thêm.',
    actions: ['Bổ sung ngày thêm'],
  },
] as const;

export const JOURNEY_WEATHER_RULES: readonly JourneyWeatherRule[] = [
  {
    activity: 'Đi rừng, săn mây, dạo hồ',
    fallbackGuidance: 'Đổi sang trải nghiệm trong nhà, tìm hiểu sản phẩm địa phương hoặc dời ngày nếu mục tiêu chính là ngắm cảnh.',
  },
  {
    activity: 'Hái chè, thăm nông trại',
    fallbackGuidance: 'Thưởng trà, xem chế biến hoặc học tại khu có mái che.',
  },
  {
    activity: 'Cắm trại, dã ngoại',
    fallbackGuidance: 'Hỏi khách về homestay, khách sạn hoặc nhà hàng và báo phần chi phí thay đổi.',
  },
  {
    activity: 'Trò chơi tập thể',
    fallbackGuidance: 'Kiểm tra phòng sinh hoạt, sức chứa, phí thuê và thiết bị.',
  },
] as const;

/** Section 09 QA matrix mapping 6 companion groups × 4 standard durations. */
export const JOURNEY_QA_MATRIX: Readonly<
  Record<
    CompanionType,
    { 'half-day': CanonicalItineraryTemplateId; 'one-day': CanonicalItineraryTemplateId; 'two-days': CanonicalItineraryTemplateId; 'three-days': CanonicalItineraryTemplateId }
  >
> = {
  solo: { 'half-day': 'BV01', 'one-day': 'BV16', 'two-days': 'BV21', 'three-days': 'BV11' },
  couple: { 'half-day': 'BV02', 'one-day': 'BV07', 'two-days': 'BV08', 'three-days': 'BV11' },
  family: { 'half-day': 'BV14', 'one-day': 'BV05', 'two-days': 'BV09', 'three-days': 'BV26' },
  friends: { 'half-day': 'BV13', 'one-day': 'BV03', 'two-days': 'BV22', 'three-days': 'BV27' },
  school: { 'half-day': 'BV15', 'one-day': 'BV06', 'two-days': 'BV23', 'three-days': 'BV29' },
  corporate: { 'half-day': 'BV15', 'one-day': 'BV19', 'two-days': 'BV10', 'three-days': 'BV28' },
} as const;
