import { DESTINATION_BY_ID, JOURNEY_WEATHER_RULES } from '../../../constants';
import { ITINERARY_TEMPLATES } from '../../../data/itineraries';
import type {
  DestinationId,
  Itinerary,
  ItineraryTemplate,
  JourneyExceptionMessage,
  JourneyRecommendation,
  JourneyScore,
  JourneyScoreBreakdown,
  JourneyWeatherRule,
  TravelPreferences,
} from '../../../types';
import { formatTripDuration, formatVnd, isDestinationId, normalizeTripDurationSpec } from '../../../utils';
import {
  estimateJourneyCost,
  toTravelCostContract,
  type JourneyCostEstimate,
  type JourneyCostEstimateOptions,
} from './costEstimator';
import {
  getJourneyExceptionMessage,
  getTotalGroupSize,
  isOvernightTrip,
  resolveBudgetCapPerPerson,
  resolveEffectiveVisitedDestinations,
  resolveSuggestDefaults,
  validateJourneyPreferences,
  type JourneyValidationResult,
} from './questionnaire';
import {
  DEFAULT_JOURNEY_SUBSCORING_CONFIG,
  PROVISIONAL_SUBSCORING_NOTICE,
  type JourneySubScoringConfig,
} from './scoringConfig';

export type HardFilterStatus = 'eligible' | 'ineligible' | 'needs-confirmation';

export interface HardFilterResult {
  status: HardFilterStatus;
  rejectionReasons: string[];
  pendingConfirmations: string[];
  rejectedByBudget: boolean;
  onlyBudgetOrDurationMismatch: boolean;
}

export interface MandatoryRequirementsInput {
  destinationIds?: Array<DestinationId | string>;
  transport?: string;
  accommodation?: string;
}

export interface RecommendJourneysOptions {
  /** Optional Passport visited destination IDs — ONLY read when `preferences.usePassportHistoryConsent === true`. */
  passportVisitedIds?: ReadonlyArray<DestinationId | string>;
  /** Custom sub-scoring config override for testing or future approved weights. */
  scoringConfig?: JourneySubScoringConfig;
  /** Optional cost estimation overrides (confirmed transport quote, family room, extra days). */
  costOptions?: JourneyCostEstimateOptions;
  /** Optional user-flagged mandatory requirements that must be satisfied strictly. */
  mandatory?: MandatoryRequirementsInput;
  /** Custom template list (defaults to all 30 canonical BV01–BV30 templates). */
  templates?: readonly ItineraryTemplate[];
  /** Maximum results returned (strictly capped at 3 per spec). */
  maxResults?: number;
}

export interface EnhancedJourneyRecommendation extends JourneyRecommendation {
  templateId: ItineraryTemplate['id'];
  costEstimate: JourneyCostEstimate;
  filterStatus: Exclude<HardFilterStatus, 'ineligible'>;
  weatherRules: JourneyWeatherRule[];
}

export interface JourneyFallback {
  ranked: Array<{
    template: ItineraryTemplate;
    matchReasons: string[];
    unmetConditions: string[];
    pendingConfirmations: string[];
    isRelativeMatch: boolean;
  }>;
  hasRelativeMatches: boolean;
}

export interface JourneyRecommendationResult {
  validation: JourneyValidationResult;
  recommendations: EnhancedJourneyRecommendation[];
  fallback: JourneyFallback | null;
  exceptions: JourneyExceptionMessage[];
  /** Always false until sub-scoring is approved by client. */
  showMatchPercentage: false;
  provisionalScoringNotice: string;
  evaluatedCount: number;
  rejectedCount: number;
}

function parseTimeMinutes(value?: string): number | undefined {
  if (!value) return undefined;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
}

function getTemplateLastStopEndMinutes(template: ItineraryTemplate): number | undefined {
  const lastDay = template.days[template.days.length - 1];
  const lastStop = lastDay?.stops[lastDay.stops.length - 1];
  return parseTimeMinutes(lastStop?.end);
}

function getDepartureMonth(departureDate?: string): number | undefined {
  if (!departureDate) return undefined;
  const parsed = new Date(departureDate);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.getMonth() + 1; // 1..12
}

function hasServiceGroupDestination(template: ItineraryTemplate): boolean {
  return template.destinationIds.some(
    (id) => isDestinationId(id) && DESTINATION_BY_ID[id].kind === 'service-group',
  );
}

/**
 * Evaluates hard filter criteria BEFORE scoring.
 * Distinguishes `'eligible'`, `'ineligible'`, and `'needs-confirmation'` — missing operational
 * data (GPS, opening hours, capacity, unquoted transport) is NEVER silently treated as verified.
 */
export function evaluateHardFilters(
  template: ItineraryTemplate,
  preferences: TravelPreferences,
  costEstimate: JourneyCostEstimate,
  mandatory?: MandatoryRequirementsInput,
): HardFilterResult {
  const rejectionReasons: string[] = [];
  const pendingConfirmations: string[] = [];
  let rejectedByBudget = false;

  // 1. Duration & half-day session check
  let normalizedDuration;
  try {
    normalizedDuration = normalizeTripDurationSpec(preferences.duration, preferences.durationSpec);
  } catch {
    rejectionReasons.push('Thời lượng chuyến đi không hợp lệ.');
    return {
      status: 'ineligible', rejectionReasons, pendingConfirmations, rejectedByBudget,
      onlyBudgetOrDurationMismatch: false,
    };
  }

  const rejectedByDuration =
    normalizedDuration.days <= 4 && template.duration.preset !== normalizedDuration.preset;
  if (normalizedDuration.days > 4) {
    // Only BV30 (4N3Đ) serves as the base frame for >4-day trips
    if (template.id !== 'BV30') {
      rejectionReasons.push('Chuyến đi trên 4 ngày chỉ dùng khung BV30 làm điểm xuất phát.');
    } else {
      pendingConfirmations.push(
        `Chuyến đi ${normalizedDuration.days} ngày ${normalizedDuration.nights} đêm vượt khung BV30 — cần bổ sung điểm đến và báo giá ngày thêm.`,
      );
    }
  } else if (rejectedByDuration) {
    rejectionReasons.push(
      `Thời lượng mẫu là ${formatTripDuration(template.duration)}, bạn chọn ${formatTripDuration(normalizedDuration)}.`,
    );
  }

  if (
    normalizedDuration.preset === 'half-day' &&
    normalizedDuration.halfDaySession &&
    template.halfDaySession &&
    template.halfDaySession !== normalizedDuration.halfDaySession
  ) {
    rejectionReasons.push(
      `Lịch trình này phù hợp buổi ${template.halfDaySession === 'morning' ? 'sáng' : 'chiều'}, khác với buổi bạn chọn.`,
    );
  }

  // 2. Companion compatibility
  if (
    preferences.companion &&
    !template.suitableCompanions.includes(preferences.companion as ItineraryTemplate['suitableCompanions'][number])
  ) {
    rejectionReasons.push('Lịch trình không thuộc nhóm đồng hành đã chọn.');
  }

  // 3. Return time & origin check
  const userReturnMin = parseTimeMinutes(preferences.returnByTime);
  const templateEndMin = getTemplateLastStopEndMinutes(template);
  if (userReturnMin !== undefined && templateEndMin !== undefined && templateEndMin > userReturnMin) {
    rejectionReasons.push('Giờ kết thúc dự kiến vượt quá giờ cần về bạn yêu cầu.');
  }
  if (normalizedDuration.preset === 'half-day' && preferences.origin === 'hanoi-center') {
    pendingConfirmations.push(
      'Mẫu nửa ngày khởi hành tại Ba Vì — cần xác nhận quỹ thời gian di chuyển khứ hồi từ nội thành Hà Nội.',
    );
  }

  // 4. Strict budget cap (NO over-budget tolerance allowed in Phase 07.2)
  const budgetCap = resolveBudgetCapPerPerson(preferences);
  if (budgetCap !== undefined) {
    if (costEstimate.knownPerPersonTotal > budgetCap) {
      rejectedByBudget = true;
      const costLabel = costEstimate.isCompleteTotal ? 'Dự toán theo lựa chọn' : 'Phần chi phí đã biết';
      const overage = formatVnd(costEstimate.knownPerPersonTotal - budgetCap, 'đ');
      rejectionReasons.push(
        `${costLabel} vượt trần ngân sách ${overage}/người.`,
      );
    } else if (!costEstimate.isCompleteTotal) {
      pendingConfirmations.push(
        'Chưa đủ báo giá cho một số khoản điều chỉnh — cần xác nhận tổng thực tế không vượt trần ngân sách.',
      );
    }
  }

  // 5. Group size & vehicle/venue capacity checks
  const groupSize = getTotalGroupSize(preferences);
  if (
    groupSize >= 15 &&
    (preferences.transport === 'motorbike' ||
      preferences.transport === 'car' ||
      (preferences.transport === 'suggest' &&
        (template.defaultTransport === 'motorbike' || template.defaultTransport === 'car')))
  ) {
    rejectionReasons.push('Quy mô nhóm lớn không phù hợp với phương tiện xe máy/ô tô cá nhân đơn lẻ.');
  }
  if (
    template.id === 'BV30' &&
    (preferences.companion === 'school' || preferences.companion === 'corporate')
  ) {
    pendingConfirmations.push('Cần xây dựng lại hoạt động và kiểm tra sức chứa khi áp dụng BV30 cho đoàn trường/doanh nghiệp.');
  }
  if (groupSize > 0 && groupSize !== template.sampleGroupSize) {
    pendingConfirmations.push(
      `Quy mô nhóm (${groupSize} người) khác nhóm mẫu (${template.sampleGroupSize} người) — cần xác nhận sức chứa xe và phòng.`,
    );
  }

  // 6. Accessibility & special requirements
  const specialReqs = preferences.specialRequirements ?? [];
  if (
    (specialReqs.includes('limited-stairs') || specialReqs.includes('wheelchair-stroller')) &&
    template.involvesStairs === true
  ) {
    rejectionReasons.push('Lịch trình có chặng leo bậc đá, không đáp ứng yêu cầu hạn chế leo bậc/xe lăn.');
  }
  if (specialReqs.includes('wheelchair-stroller')) {
    pendingConfirmations.push('Cần xác nhận thực tế lối đi xe lăn/xe đẩy tại từng điểm dừng.');
  }
  if (specialReqs.includes('elderly')) {
    pendingConfirmations.push('Cần xác nhận quãng đi bộ và điểm nghỉ phù hợp người cao tuổi.');
  }
  if (specialReqs.includes('vegetarian')) {
    pendingConfirmations.push('Cần xác nhận thực đơn chay với cơ sở ăn uống.');
  }

  // 7. User-marked mandatory requirements
  if (mandatory?.destinationIds?.length) {
    for (const reqDestId of mandatory.destinationIds) {
      if (!template.destinationIds.includes(reqDestId)) {
        rejectionReasons.push(`Thiếu điểm đến bắt buộc (${reqDestId}).`);
      }
    }
  }
  const mandatoryTransportUnconfirmed = Boolean(
    mandatory?.transport &&
    mandatory.transport !== 'suggest' &&
    template.defaultTransport !== mandatory.transport &&
    !(template.allowedTransports ?? []).includes(mandatory.transport as ItineraryTemplate['defaultTransport']),
  );
  if (mandatoryTransportUnconfirmed) {
    pendingConfirmations.push(
      `Chưa xác nhận lịch trình hỗ trợ phương tiện bắt buộc (${mandatory?.transport}); đang giữ ở trạng thái cần xác nhận.`,
    );
  }
  if (
    mandatory?.accommodation &&
    mandatory.accommodation !== 'suggest' &&
    mandatory.accommodation !== 'already-booked' &&
    isOvernightTrip(template.duration.preset, template.duration) &&
    template.defaultAccommodation !== mandatory.accommodation
  ) {
    rejectionReasons.push(`Không khớp yêu cầu lưu trú bắt buộc (${mandatory.accommodation}).`);
  }

  // 8. Missing operational verification data (never silently treated as verified)
  if (!costEstimate.isCompleteTotal) {
    for (const pending of costEstimate.pendingItems) {
      pendingConfirmations.push(`${pending.label}: ${pending.reason}`);
    }
  }
  if (hasServiceGroupDestination(template)) {
    pendingConfirmations.push('Bao gồm nhóm dịch vụ cần xác nhận cơ sở cụ thể, giờ đón khách và báo giá.');
  }
  if (template.mapWaypoints?.some((wp) => wp.coordinatesStatus === 'pending')) {
    pendingConfirmations.push('Tọa độ GPS và thời gian di chuyển thực tế đang chờ xác thực.');
  }
  if (template.isSeasonal) {
    pendingConfirmations.push('Hoạt động phụ thuộc mùa hoa và điều kiện thực tế.');
  }
  for (const req of template.requiresConfirmation ?? []) {
    if (!pendingConfirmations.includes(req)) {
      pendingConfirmations.push(req);
    }
  }

  if (rejectionReasons.length > 0) {
    return {
      status: 'ineligible',
      rejectionReasons,
      pendingConfirmations,
      rejectedByBudget,
      onlyBudgetOrDurationMismatch:
        !mandatoryTransportUnconfirmed &&
        rejectionReasons.length === Number(rejectedByBudget) + Number(rejectedByDuration),
    };
  }

  return {
    status: pendingConfirmations.length > 0 ? 'needs-confirmation' : 'eligible',
    rejectionReasons: [],
    pendingConfirmations,
    rejectedByBudget: false,
    onlyBudgetOrDurationMismatch: false,
  };
}

/**
 * Deterministic 100-point rubric scoring function sourced solely from `JOURNEY_SCORE_WEIGHTS`
 * via `DEFAULT_JOURNEY_SUBSCORING_CONFIG`.
 */
export function scoreTemplate(
  template: ItineraryTemplate,
  preferences: TravelPreferences,
  costEstimate: JourneyCostEstimate,
  options: Pick<RecommendJourneysOptions, 'passportVisitedIds' | 'scoringConfig'> = {},
): JourneyScore {
  const cfg = options.scoringConfig ?? DEFAULT_JOURNEY_SUBSCORING_CONFIG;
  const w = cfg.weights;
  const matchReasons: string[] = [];

  // 1. Interests (max 30)
  const selectedInterests = preferences.interests.filter((i) => i.trim().length > 0);
  const usesSuggestInterest =
    selectedInterests.length === 0 || selectedInterests.includes('suggest');
  let interestsScore: number;
  if (usesSuggestInterest) {
    const rule = resolveSuggestDefaults(preferences.companion);
    const isRef = rule?.referenceTemplateIds.includes(template.id as never) ?? false;
    interestsScore = Math.round(
      w.interests * (isRef ? cfg.interests.suggestReferenceRatio : cfg.interests.suggestOtherRatio),
    );
    if (isRef && rule) {
      const companionLabels: Readonly<Record<string, string>> = {
        solo: 'đi một mình',
        couple: 'cặp đôi',
        family: 'gia đình',
        friends: 'nhóm bạn',
        school: 'trường học',
        corporate: 'doanh nghiệp',
      };
      const label = companionLabels[preferences.companion] ?? preferences.companion;
      matchReasons.push(`Phù hợp gợi ý mặc định cho nhóm ${label} (${rule.defaultFocus})`);
    }
  } else {
    const matched = selectedInterests.filter((i) =>
      template.interests.includes(i as ItineraryTemplate['interests'][number]),
    );
    const ratio = matched.length / selectedInterests.length;
    interestsScore = Math.round(w.interests * ratio);
    if (matched.length > 0) {
      matchReasons.push(`Khớp ${matched.length}/${selectedInterests.length} sở thích đã chọn.`);
    }
  }

  // 2. Budget (max 20)
  const budgetCap = resolveBudgetCapPerPerson(preferences);
  let budgetScore: number;
  if (budgetCap === undefined) {
    budgetScore = Math.round(w.budget * cfg.budget.unspecifiedRatio);
  } else if (!costEstimate.isCompleteTotal) {
    budgetScore = Math.round(w.budget * cfg.budget.incompleteTotalRatio);
  } else if (costEstimate.knownPerPersonTotal <= budgetCap * cfg.budget.comfortableThresholdRatio) {
    budgetScore = Math.round(w.budget * cfg.budget.comfortableRatio);
    matchReasons.push('Chi phí mẫu nằm gọn trong trần ngân sách.');
  } else if (costEstimate.knownPerPersonTotal <= budgetCap) {
    budgetScore = Math.round(w.budget * cfg.budget.nearCapRatio);
    matchReasons.push('Chi phí mẫu nằm trong trần ngân sách đã chọn.');
  } else {
    budgetScore = 0;
  }

  // 3. Companion (max 15)
  const companionMatched = template.suitableCompanions.includes(
    preferences.companion as ItineraryTemplate['suitableCompanions'][number],
  );
  const companionScore = companionMatched ? w.companion : 0;
  if (companionMatched) {
    matchReasons.push('Thiết kế phù hợp với nhóm người đồng hành.');
  }

  // 4. Style (max 10)
  let styleScore: number;
  if (!preferences.style || preferences.style === 'suggest') {
    styleScore = Math.round(w.style * cfg.style.suggestRatio);
  } else if (template.styles.includes(preferences.style as ItineraryTemplate['styles'][number])) {
    styleScore = Math.round(w.style * cfg.style.exactMatchRatio);
    matchReasons.push(`Khớp nhịp đi “${preferences.style}”.`);
  } else {
    const adjacent = cfg.style.adjacentPairs[preferences.style] ?? [];
    const hasAdjacent = template.styles.some((s) => adjacent.includes(s));
    styleScore = Math.round(
      w.style * (hasAdjacent ? cfg.style.adjacentMatchRatio : cfg.style.mismatchRatio),
    );
  }

  // 5. Route (max 10) — uses verified metadata only (no fake distance/minutes)
  const originPts = template.defaultOrigin === preferences.origin ? cfg.route.originMatchPoints : 0;
  const transportMatched =
    !preferences.transport ||
    preferences.transport === 'suggest' ||
    template.defaultTransport === preferences.transport ||
    (template.allowedTransports ?? []).includes(preferences.transport as ItineraryTemplate['defaultTransport']);
  const transportPts = transportMatched ? cfg.route.transportMatchPoints : 0;
  const segCount = template.segments?.length ?? 0;
  const segPts =
    segCount <= cfg.route.compactMaxSegments
      ? cfg.route.segmentCompactPoints
      : segCount <= cfg.route.moderateMaxSegments
        ? cfg.route.segmentModeratePoints
        : 0;
  const routeScore = Math.min(w.route, originPts + transportPts + segPts);

  // 6. Accommodation (max 5) — NEVER deduct for day or half-day trips
  const isOvernight = isOvernightTrip(template.duration.preset, template.duration);
  let accommodationScore: number;
  if (!isOvernight) {
    accommodationScore = Math.round(w.accommodation * cfg.accommodation.dayTripRatio);
  } else if (
    !preferences.accommodation ||
    preferences.accommodation === 'suggest' ||
    preferences.accommodation === 'already-booked' ||
    template.defaultAccommodation === preferences.accommodation
  ) {
    accommodationScore = Math.round(w.accommodation * cfg.accommodation.matchOrNeutralRatio);
    if (preferences.accommodation && template.defaultAccommodation === preferences.accommodation) {
      matchReasons.push('Khớp loại hình lưu trú mong muốn.');
    }
  } else {
    accommodationScore = Math.round(w.accommodation * cfg.accommodation.mismatchRatio);
  }

  // 7. Season (max 5)
  let seasonScore: number;
  if (!template.isSeasonal) {
    seasonScore = Math.round(w.season * cfg.season.inSeasonOrNonSeasonalRatio);
  } else {
    const month = getDepartureMonth(preferences.departureDate);
    if (month === undefined) {
      seasonScore = Math.round(w.season * cfg.season.unspecifiedDateRatio);
    } else if (cfg.season.wildSunflowerPeakMonths.includes(month)) {
      seasonScore = Math.round(w.season * cfg.season.inSeasonOrNonSeasonalRatio);
      matchReasons.push('Đúng mùa đẹp của lịch trình theo mùa.');
    } else {
      seasonScore = Math.round(w.season * cfg.season.outOfSeasonRatio);
    }
  }

  // 8. New experiences (max 5) — NEVER penalize declining Passport consent
  const visitedIds = resolveEffectiveVisitedDestinations(preferences, options.passportVisitedIds);
  let newExperiencesScore: number;
  if (preferences.usePassportHistoryConsent !== true || visitedIds.length === 0) {
    newExperiencesScore = Math.round(w.newExperiences * cfg.newExperiences.noConsentOrNoHistoryRatio);
  } else {
    const visitedSet = new Set(visitedIds);
    const totalDests = template.destinationIds.length || 1;
    const unvisitedCount = template.destinationIds.filter((id) => !visitedSet.has(id)).length;
    const ratio =
      preferences.revisitPreference === 'want-revisit'
        ? (totalDests - unvisitedCount) / totalDests
        : unvisitedCount / totalDests;
    newExperiencesScore = Math.round(w.newExperiences * ratio);
    if (unvisitedCount > 0 && preferences.revisitPreference !== 'want-revisit') {
      matchReasons.push(`Có ${unvisitedCount}/${totalDests} điểm bạn chưa từng check-in.`);
    }
  }

  const breakdown: JourneyScoreBreakdown = {
    interests: interestsScore,
    budget: budgetScore,
    companion: companionScore,
    style: styleScore,
    route: routeScore,
    accommodation: accommodationScore,
    season: seasonScore,
    newExperiences: newExperiencesScore,
  };

  const total =
    breakdown.interests +
    breakdown.budget +
    breakdown.companion +
    breakdown.style +
    breakdown.route +
    breakdown.accommodation +
    breakdown.season +
    breakdown.newExperiences;

  return {
    total: Math.min(100, Math.max(0, total)),
    breakdown,
    matchReasons,
  };
}

/** Matches template activities against canonical `JOURNEY_WEATHER_RULES`. */
export function getWeatherFallbackRules(template: ItineraryTemplate): JourneyWeatherRule[] {
  const haystack = [
    template.title,
    template.summary,
    template.weatherFallback,
    ...template.days.flatMap((d) => d.stops.map((s) => s.label)),
  ]
    .join(' ')
    .toLowerCase();

  const matched: JourneyWeatherRule[] = [];
  for (const rule of JOURNEY_WEATHER_RULES) {
    const key = rule.activity.toLowerCase();
    if (
      (key.includes('đi rừng') && (haystack.includes('rừng') || haystack.includes('săn mây') || haystack.includes('hồ') || haystack.includes('thác'))) ||
      (key.includes('hái chè') && (haystack.includes('chè') || haystack.includes('nông trại') || haystack.includes('bò sữa'))) ||
      (key.includes('cắm trại') && (haystack.includes('cắm trại') || haystack.includes('dã ngoại') || haystack.includes('lều') || haystack.includes('picnic'))) ||
      (key.includes('trò chơi tập thể') && (haystack.includes('team building') || haystack.includes('tập thể') || haystack.includes('trò chơi')))
    ) {
      matched.push(rule);
    }
  }
  return matched;
}

function toItineraryContract(
  template: ItineraryTemplate,
  costEstimate: JourneyCostEstimate,
): Itinerary {
  return {
    id: `itinerary-${template.id.toLowerCase()}`,
    templateId: template.id,
    name: template.title,
    duration: template.duration.preset,
    durationSpec: template.duration,
    stops: template.days.flatMap((day) => day.stops),
    days: template.days,
    cost: toTravelCostContract(costEstimate),
    segments: template.segments,
    notes: template.notes,
    weatherFallback: template.weatherFallback,
  };
}

type EvaluatedTemplate = {
  template: ItineraryTemplate;
  filter: HardFilterResult;
  costEstimate: JourneyCostEstimate;
};

// These limits only control the wording for reference cards after a strict no-match.
const MAX_RELATIVE_BUDGET_OVERAGE_RATIO = 0.1;
const MAX_RELATIVE_DURATION_GAP_DAYS = 0.5;

function buildJourneyFallback(
  rejected: EvaluatedTemplate[],
  preferences: TravelPreferences,
  validation: JourneyValidationResult,
  options: RecommendJourneysOptions,
): JourneyFallback {
  const duration = validation.normalizedDuration;
  const requestedDays = duration?.preset === 'half-day' ? 0.5 : duration?.days ?? 0;
  const budgetCap = validation.budgetCapPerPerson;
  const interests = preferences.interests.filter((interest) => interest.trim().length > 0);
  const usesSuggestedInterests = interests.length === 0 || interests.includes('suggest');
  const ranked = rejected.map(({ template, filter, costEstimate }) => {
    const templateDays = template.duration.preset === 'half-day' ? 0.5 : template.duration.days;
    const durationGap = Math.abs(requestedDays - templateDays);
    const budgetOverage = budgetCap === undefined
      ? 0
      : Math.max(0, costEstimate.knownPerPersonTotal - budgetCap);
    const score = scoreTemplate(template, preferences, costEstimate, options);
    const isRelativeMatch =
      filter.onlyBudgetOrDurationMismatch &&
      (usesSuggestedInterests || template.interests.some((interest) => interests.includes(interest))) &&
      duration?.nights === template.duration.nights &&
      durationGap <= MAX_RELATIVE_DURATION_GAP_DAYS &&
      (budgetCap === undefined ||
        (costEstimate.isCompleteTotal &&
          budgetOverage <= budgetCap * MAX_RELATIVE_BUDGET_OVERAGE_RATIO));

    return {
      template,
      score,
      durationGap,
      budgetOverage,
      isRelativeMatch,
      unmetConditions: filter.rejectionReasons,
      pendingConfirmations: filter.pendingConfirmations,
    };
  }).sort((a, b) =>
    b.score.total - a.score.total ||
    a.unmetConditions.length - b.unmetConditions.length ||
    a.durationGap - b.durationGap ||
    a.budgetOverage - b.budgetOverage ||
    a.template.id.localeCompare(b.template.id),
  );

  // The canonical dataset is unique. Custom engine callers can pass the same ID twice.
  const seen = new Set<string>();
  const entries: JourneyFallback['ranked'] = [];
  for (const { template, score, unmetConditions, pendingConfirmations, isRelativeMatch } of ranked) {
    if (seen.has(template.id)) continue;
    seen.add(template.id);
    entries.push({ template, matchReasons: score.matchReasons, unmetConditions, pendingConfirmations, isRelativeMatch });
  }
  return { ranked: entries, hasRelativeMatches: entries.some((entry) => entry.isRelativeMatch) };
}

/**
 * Pure offline rule-based Journey recommendation engine.
 * Hard-filters strictly before scoring, ranks deterministically (max 3 results, never pads),
 * and surfaces canonical exception messages without hiding unverified data.
 */
export function recommendJourneys(
  preferences: TravelPreferences,
  options: RecommendJourneysOptions = {},
): JourneyRecommendationResult {
  const validation = validateJourneyPreferences(preferences);
  const exceptions: JourneyExceptionMessage[] = [...validation.exceptions];
  const maxResults = Math.min(3, Math.max(0, options.maxResults ?? 3));

  if (!validation.valid) {
    return {
      validation,
      recommendations: [],
      fallback: null,
      exceptions,
      showMatchPercentage: false,
      provisionalScoringNotice: PROVISIONAL_SUBSCORING_NOTICE,
      evaluatedCount: 0,
      rejectedCount: 0,
    };
  }

  const templates = options.templates ?? ITINERARY_TEMPLATES;
  const candidates: Array<EvaluatedTemplate & { score: JourneyScore }> = [];
  const rejected: EvaluatedTemplate[] = [];

  let rejectedCount = 0;
  let hadBudgetRejection = false;

  for (const template of templates) {
    const costEstimate = estimateJourneyCost(template, preferences, options.costOptions);
    const filter = evaluateHardFilters(template, preferences, costEstimate, options.mandatory);

    if (filter.status === 'ineligible') {
      rejected.push({ template, filter, costEstimate });
      rejectedCount += 1;
      if (filter.rejectedByBudget) {
        hadBudgetRejection = true;
      }
      continue;
    }

    const score = scoreTemplate(template, preferences, costEstimate, {
      passportVisitedIds: options.passportVisitedIds,
      scoringConfig: options.scoringConfig,
    });

    candidates.push({ template, filter, costEstimate, score });
  }

  // Deterministic tie-breaking: score desc -> pendingConfirmations asc -> segments asc -> id asc
  candidates.sort((a, b) => {
    if (b.score.total !== a.score.total) return b.score.total - a.score.total;
    if (a.filter.pendingConfirmations.length !== b.filter.pendingConfirmations.length) {
      return a.filter.pendingConfirmations.length - b.filter.pendingConfirmations.length;
    }
    const segA = a.template.segments?.length ?? 0;
    const segB = b.template.segments?.length ?? 0;
    if (segA !== segB) return segA - segB;
    return a.template.id.localeCompare(b.template.id);
  });

  const selected = candidates.slice(0, maxResults);
  const recommendations: EnhancedJourneyRecommendation[] = selected.map(
    ({ template, filter, costEstimate, score }) => ({
      templateId: template.id,
      itinerary: toItineraryContract(template, costEstimate),
      score,
      pendingConfirmations: filter.pendingConfirmations,
      adjustmentsApplied: costEstimate.adjustmentsApplied,
      costEstimate,
      filterStatus: filter.status === 'eligible' ? 'eligible' : 'needs-confirmation',
      weatherRules: getWeatherFallbackRules(template),
    }),
  );

  // Canonical exception handling
  if (recommendations.length === 0) {
    exceptions.push(
      getJourneyExceptionMessage(hadBudgetRejection ? 'budget-mismatch' : 'no-match'),
    );
  } else if (
    recommendations.some((rec) => rec.costEstimate.pendingItems.some((p) => p.category === 'transport'))
  ) {
    exceptions.push(getJourneyExceptionMessage('missing-transport-cost'));
  }

  return {
    validation,
    recommendations,
    fallback: candidates.length === 0
      ? buildJourneyFallback(rejected, preferences, validation, options)
      : null,
    exceptions,
    showMatchPercentage: false,
    provisionalScoringNotice: PROVISIONAL_SUBSCORING_NOTICE,
    evaluatedCount: templates.length,
    rejectedCount,
  };
}
