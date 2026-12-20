import {
  JOURNEY_BUDGET_RANGES,
  JOURNEY_EXCEPTION_MESSAGES,
  JOURNEY_QUESTIONNAIRE,
  JOURNEY_SUGGEST_DEFAULTS,
} from '../../../constants';
import type {
  CompanionType,
  DestinationId,
  JourneyExceptionMessage,
  JourneyExceptionType,
  JourneyQuestionDefinition,
  JourneyQuestionStep,
  JourneySuggestDefaultRule,
  TravelPreferences,
  TripDurationPreset,
  TripDurationSpec,
  VndAmount,
} from '../../../types';
import { isValidTripDurationSpec, normalizeTripDurationSpec } from '../../../utils';

export type JourneyValidationCode =
  | 'missing-companion'
  | 'missing-group-size'
  | 'invalid-group-size'
  | 'invalid-duration'
  | 'missing-half-day-session'
  | 'missing-origin'
  | 'invalid-budget'
  | 'missing-interests'
  | 'too-many-interests'
  | 'missing-style'
  | 'missing-transport'
  | 'invalid-return-time'
  | 'over-four-days'
  | 'already-booked-day-trip'
  | 'already-booked-missing-address'
  | 'half-day-from-hanoi'
  | 'companion-group-size-mismatch';

export interface JourneyValidationIssue {
  field: keyof TravelPreferences | 'groupSize' | 'durationSpec';
  code: JourneyValidationCode;
  message: string;
  severity: 'error' | 'warning';
}

export interface JourneyValidationResult {
  valid: boolean;
  errors: JourneyValidationIssue[];
  warnings: JourneyValidationIssue[];
  exceptions: JourneyExceptionMessage[];
  normalizedDuration?: TripDurationSpec;
  groupSize: number;
  budgetCapPerPerson?: VndAmount;
  isOvernight: boolean;
}

const VALID_COMPANIONS: ReadonlySet<string> = new Set<CompanionType>([
  'solo',
  'couple',
  'family',
  'friends',
  'school',
  'corporate',
]);

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Returns clean default preferences for the 3-step, 6-core-question Journey planner. */
export function createInitialJourneyPreferences(): TravelPreferences {
  return {
    companion: '',
    adults: 0,
    children: 0,
    duration: 'one-day',
    budgetTier: 'unspecified',
    interests: ['suggest'],
    style: 'suggest',
    transport: 'suggest',
    origin: 'hanoi-center',
    usePassportHistoryConsent: false,
  };
}

/** Returns true only when the trip spans more than one day or explicitly includes overnight stay. */
export function isOvernightTrip(
  duration: TripDurationPreset,
  durationSpec?: TripDurationSpec,
): boolean {
  if (durationSpec && isValidTripDurationSpec(durationSpec) && durationSpec.preset === duration) {
    return durationSpec.days > 1 || durationSpec.nights > 0;
  }
  switch (duration) {
    case 'two-days':
    case 'three-days':
    case 'four-days':
      return true;
    case 'custom':
      return durationSpec ? durationSpec.days > 1 || durationSpec.nights > 0 : false;
    case 'half-day':
    case 'one-day':
    default:
      return false;
  }
}

/**
 * Returns questionnaire definitions visible for the current preferences (optionally filtered by step).
 * Conditional overnight accommodation is excluded for half-day and one-day trips.
 */
export function getVisibleQuestions(
  preferences: Pick<TravelPreferences, 'duration' | 'durationSpec'>,
  step?: JourneyQuestionStep,
): JourneyQuestionDefinition[] {
  const overnight = isOvernightTrip(preferences.duration, preferences.durationSpec);
  return JOURNEY_QUESTIONNAIRE.filter((question) => {
    if (step !== undefined && question.step !== step) {
      return false;
    }
    if (question.conditionalOn === 'overnight' && !overnight) {
      return false;
    }
    return true;
  });
}

/** The 6 canonical core question IDs (excluding separate departure/origin logistics entry). */
const CORE_QUESTION_IDS: ReadonlySet<string> = new Set([
  'duration',
  'companion',
  'budget',
  'interests',
  'style',
  'transport',
]);

/** Returns the 6 core questions across the 3 questionnaire steps. */
export function getCoreQuestions(): JourneyQuestionDefinition[] {
  return JOURNEY_QUESTIONNAIRE.filter((question) => CORE_QUESTION_IDS.has(question.id));
}

/** Returns all required question entries in `JOURNEY_QUESTIONNAIRE` (7 entries including `departure-origin`). */
export function getRequiredQuestions(): JourneyQuestionDefinition[] {
  return JOURNEY_QUESTIONNAIRE.filter((question) => question.required);
}

/** Computes total travelers (adults + children); returns 0 when counts are missing or invalid. */
export function getTotalGroupSize(
  preferences: Pick<TravelPreferences, 'adults' | 'children'>,
): number {
  const adults = Number.isInteger(preferences.adults) && preferences.adults >= 0 ? preferences.adults : 0;
  const children = Number.isInteger(preferences.children) && preferences.children >= 0 ? preferences.children : 0;
  return adults + children;
}

/** Looks up a canonical Journey exception message from constants. */
export function getJourneyExceptionMessage(type: JourneyExceptionType): JourneyExceptionMessage {
  const found = JOURNEY_EXCEPTION_MESSAGES.find((item) => item.type === type);
  if (!found) {
    throw new Error(`Unknown JourneyExceptionType: ${type}`);
  }
  return found;
}

/**
 * Resolves the hard per-person budget cap in VND from explicit `budgetPerPerson`
 * (converting group-scoped budgets by dividing by `groupSize`) or from `budgetTier`.
 * Returns `undefined` when unspecified or `'over-2m'`.
 */
export function resolveBudgetCapPerPerson(
  preferences: Pick<TravelPreferences, 'budgetPerPerson' | 'budgetTier' | 'budgetScope' | 'adults' | 'children'>,
): VndAmount | undefined {
  const groupSize = getTotalGroupSize(preferences);
  if (typeof preferences.budgetPerPerson === 'number' && Number.isFinite(preferences.budgetPerPerson)) {
    if (preferences.budgetPerPerson < 0) return undefined;
    if (preferences.budgetScope === 'group') {
      return groupSize > 0 ? Math.floor(preferences.budgetPerPerson / groupSize) : undefined;
    }
    return Math.round(preferences.budgetPerPerson);
  }
  if (!preferences.budgetTier || preferences.budgetTier === 'unspecified') {
    return undefined;
  }
  const range = JOURNEY_BUDGET_RANGES.find((item) => item.tier === preferences.budgetTier);
  return range?.maxPerPerson;
}

/** Looks up default focus & reference templates when the user chooses `"Gợi ý giúp tôi"`. */
export function resolveSuggestDefaults(companion: string): JourneySuggestDefaultRule | undefined {
  return JOURNEY_SUGGEST_DEFAULTS.find((rule) => rule.companion === companion);
}

/**
 * Enforces explicit Passport history consent gate.
 * Passport visited IDs are ignored (returning `[]`) unless `usePassportHistoryConsent === true`.
 */
export function resolveEffectiveVisitedDestinations(
  preferences: Pick<TravelPreferences, 'usePassportHistoryConsent' | 'priorVisitedDestinationIds'>,
  passportVisitedIds?: ReadonlyArray<DestinationId | string>,
): string[] {
  if (preferences.usePassportHistoryConsent !== true) {
    return [];
  }
  const combined = new Set<string>();
  for (const id of preferences.priorVisitedDestinationIds ?? []) {
    if (id.trim()) combined.add(id.trim());
  }
  for (const id of passportVisitedIds ?? []) {
    if (id.trim()) combined.add(id.trim());
  }
  return Array.from(combined);
}

function isValidTimeString(value: string): boolean {
  return TIME_PATTERN.test(value.trim());
}

/** Validates user input for a single questionnaire step (1, 2, or 3). */
export function validateJourneyStep(
  step: JourneyQuestionStep,
  preferences: TravelPreferences,
): JourneyValidationResult {
  const full = validateJourneyPreferences(preferences);
  const stepFields: Record<JourneyQuestionStep, ReadonlySet<JourneyValidationIssue['field']>> = {
    1: new Set(['duration', 'durationSpec', 'origin', 'returnByTime', 'companion', 'adults', 'children', 'groupSize', 'budgetPerPerson', 'budgetTier']),
    2: new Set(['interests', 'style']),
    3: new Set(['transport', 'accommodation', 'accommodationAddress']),
  };
  const allowed = stepFields[step];
  const errors = full.errors.filter((issue) => allowed.has(issue.field));
  const warnings = full.warnings.filter((issue) => allowed.has(issue.field));
  const exceptions = step === 1 ? full.exceptions : [];
  return {
    ...full,
    valid: errors.length === 0,
    errors,
    warnings,
    exceptions,
  };
}

/**
 * Validates full TravelPreferences across all 3 steps.
 * Optional fields (`departureDate`, `returnByTime`, `revisitPreference`, `specialRequirements`,
 * `accommodationAddress`, `childAges`, `usePassportHistoryConsent`) never block progression.
 */
export function validateJourneyPreferences(
  preferences: TravelPreferences,
): JourneyValidationResult {
  const errors: JourneyValidationIssue[] = [];
  const warnings: JourneyValidationIssue[] = [];
  const exceptions: JourneyExceptionMessage[] = [];

  // Duration validation
  let normalizedDuration: TripDurationSpec | undefined;
  try {
    normalizedDuration = normalizeTripDurationSpec(preferences.duration, preferences.durationSpec);
  } catch {
    errors.push({
      field: 'durationSpec',
      code: 'invalid-duration',
      message: 'Thời lượng chuyến đi không hợp lệ hoặc mâu thuẫn với gói thời lượng đã chọn.',
      severity: 'error',
    });
  }

  const isOvernight = normalizedDuration
    ? isOvernightTrip(normalizedDuration.preset, normalizedDuration)
    : isOvernightTrip(preferences.duration, preferences.durationSpec);

  if (normalizedDuration && normalizedDuration.days > 4) {
    const overFourException = getJourneyExceptionMessage('over-four-days');
    exceptions.push(overFourException);
    warnings.push({
      field: 'durationSpec',
      code: 'over-four-days',
      message: overFourException.message,
      severity: 'warning',
    });
  }

  if (
    normalizedDuration?.preset === 'half-day' &&
    normalizedDuration.halfDaySession !== undefined &&
    normalizedDuration.halfDaySession !== 'morning' &&
    normalizedDuration.halfDaySession !== 'afternoon'
  ) {
    errors.push({
      field: 'durationSpec',
      code: 'missing-half-day-session',
      message: 'Với hành trình nửa ngày, vui lòng chọn buổi sáng hoặc buổi chiều.',
      severity: 'error',
    });
  }

  // Companion & group size validation
  if (!preferences.companion || !VALID_COMPANIONS.has(preferences.companion)) {
    errors.push({
      field: 'companion',
      code: 'missing-companion',
      message: 'Vui lòng chọn nhóm người đồng hành.',
      severity: 'error',
    });
  }

  const hasInvalidCounts =
    !Number.isInteger(preferences.adults) ||
    !Number.isInteger(preferences.children) ||
    preferences.adults < 0 ||
    preferences.children < 0;

  const groupSize = getTotalGroupSize(preferences);
  if (hasInvalidCounts) {
    errors.push({
      field: 'groupSize',
      code: 'invalid-group-size',
      message: 'Số người lớn và trẻ em phải là số nguyên không âm.',
      severity: 'error',
    });
  } else if (groupSize <= 0) {
    const missingGroup = getJourneyExceptionMessage('missing-group-size');
    exceptions.push(missingGroup);
    errors.push({
      field: 'groupSize',
      code: 'missing-group-size',
      message: missingGroup.message,
      severity: 'error',
    });
  } else if (preferences.companion === 'solo' && groupSize > 1) {
    warnings.push({
      field: 'groupSize',
      code: 'companion-group-size-mismatch',
      message: 'Bạn chọn đi một mình nhưng số người lớn hơn 1. Hệ thống sẽ tính theo tổng số người đã nhập.',
      severity: 'warning',
    });
  } else if (preferences.companion === 'couple' && groupSize !== 2) {
    warnings.push({
      field: 'groupSize',
      code: 'companion-group-size-mismatch',
      message: 'Bạn chọn đi cặp đôi nhưng số người khác 2. Vui lòng kiểm tra lại số lượng thành viên.',
      severity: 'warning',
    });
  }

  // Origin & optional return time validation
  if (!preferences.origin || !preferences.origin.trim()) {
    errors.push({
      field: 'origin',
      code: 'missing-origin',
      message: 'Vui lòng chọn điểm xuất phát.',
      severity: 'error',
    });
  } else if (normalizedDuration?.preset === 'half-day' && preferences.origin === 'hanoi-center') {
    warnings.push({
      field: 'origin',
      code: 'half-day-from-hanoi',
      message: 'Cả 5 lịch trình nửa ngày mẫu đều khởi hành tại Ba Vì. Nếu đi từ nội thành Hà Nội, cần cộng thời gian đi về và xác nhận quỹ thời gian.',
      severity: 'warning',
    });
  }

  if (preferences.returnByTime && !isValidTimeString(preferences.returnByTime)) {
    errors.push({
      field: 'returnByTime',
      code: 'invalid-return-time',
      message: 'Giờ cần về phải theo định dạng HH:mm (ví dụ 17:30).',
      severity: 'error',
    });
  }

  // Budget validation
  if (
    preferences.budgetPerPerson !== undefined &&
    (!Number.isFinite(preferences.budgetPerPerson) || preferences.budgetPerPerson < 0)
  ) {
    errors.push({
      field: 'budgetPerPerson',
      code: 'invalid-budget',
      message: 'Ngân sách phải là số không âm (VNĐ).',
      severity: 'error',
    });
  }

  // Interests validation (1–3 items or 'suggest')
  const interests = preferences.interests.filter((item) => item.trim().length > 0);
  if (interests.length === 0) {
    errors.push({
      field: 'interests',
      code: 'missing-interests',
      message: 'Vui lòng chọn ít nhất 1 sở thích hoặc “Gợi ý giúp tôi”.',
      severity: 'error',
    });
  } else if (interests.length > 3 && !interests.includes('suggest')) {
    errors.push({
      field: 'interests',
      code: 'too-many-interests',
      message: 'Vui lòng chọn tối đa 3 sở thích chính.',
      severity: 'error',
    });
  }

  // Style validation
  if (!preferences.style || !preferences.style.trim()) {
    errors.push({
      field: 'style',
      code: 'missing-style',
      message: 'Vui lòng chọn nhịp đi hoặc “Gợi ý giúp tôi”.',
      severity: 'error',
    });
  }

  // Transport validation
  if (!preferences.transport || !preferences.transport.trim()) {
    errors.push({
      field: 'transport',
      code: 'missing-transport',
      message: 'Vui lòng chọn phương tiện hoặc “Gợi ý giúp tôi”.',
      severity: 'error',
    });
  }

  // Accommodation consistency warnings (never blocking)
  if (preferences.accommodation === 'already-booked') {
    if (!isOvernight) {
      warnings.push({
        field: 'accommodation',
        code: 'already-booked-day-trip',
        message: 'Hành trình trong ngày hoặc nửa ngày không phát sinh chi phí lưu trú qua đêm; lựa chọn “Đã có chỗ ở” sẽ được bỏ qua.',
        severity: 'warning',
      });
    } else if (!preferences.accommodationAddress || !preferences.accommodationAddress.trim()) {
      warnings.push({
        field: 'accommodationAddress',
        code: 'already-booked-missing-address',
        message: 'Bạn đã đặt chỗ ở trước — vui lòng bổ sung địa chỉ để xác nhận lại quãng đường di chuyển.',
        severity: 'warning',
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    exceptions,
    normalizedDuration,
    groupSize,
    budgetCapPerPerson: resolveBudgetCapPerPerson(preferences),
    isOvernight,
  };
}
