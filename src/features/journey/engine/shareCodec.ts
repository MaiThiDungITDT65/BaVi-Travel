import type {
  AccommodationPreference,
  CompanionType,
  ItineraryTemplate,
  JourneySharePayload,
  OriginLocation,
  TravelPreferences,
  TripDurationPreset,
} from '../../../types';
import { formatTripDuration } from '../../../utils';
import type { JourneyCostEstimateOptions } from './costEstimator';
import { createInitialJourneyPreferences, isOvernightTrip } from './questionnaire';

const VALID_COMPANIONS: ReadonlySet<string> = new Set<CompanionType>([
  'solo',
  'couple',
  'family',
  'friends',
  'school',
  'corporate',
]);

const VALID_DURATIONS: ReadonlySet<string> = new Set<TripDurationPreset>([
  'half-day',
  'one-day',
  'two-days',
  'three-days',
  'four-days',
  'custom',
]);

const VALID_TRANSPORTS: ReadonlySet<string> = new Set([
  'motorbike',
  'car',
  'bus-shuttle',
  'rental-car',
  'tour-bus',
  'suggest',
]);

const VALID_ACCOMMODATIONS: ReadonlySet<string> = new Set<AccommodationPreference>([
  'hotel',
  'homestay',
  'resort',
  'villa',
  'camping',
  'already-booked',
  'suggest',
]);

const VALID_ORIGINS: ReadonlySet<string> = new Set<OriginLocation>([
  'hanoi-center',
  'bavi-area',
  'current-location',
  'other',
]);

const VALID_ROOM_PREFS: ReadonlySet<string> = new Set([
  'default',
  'double-room',
  'family-room',
]);

const VALID_HALF_DAY: ReadonlySet<string> = new Set(['morning', 'afternoon']);

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const VN_PHONE_PATTERN = /^(0|\+84)\d{8,10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface BuiltShareLink {
  /** Full shareable URL (hash route + privacy-safe query params). */
  url: string;
  /** App-relative hash route path + query string. */
  routePath: string;
  /** Canonical non-PII share payload summary. */
  payload: JourneySharePayload;
}

export interface ParsedShareParamsResult {
  hasShareParams: boolean;
  hadInvalidParams: boolean;
  fallbackNotice?: string;
  preferences: TravelPreferences;
  costOptions: JourneyCostEstimateOptions;
}

export interface ConsultationFormInput {
  contactName: string;
  phoneOrEmailDemo: string;
  preferredDate?: string;
  groupSize: number;
  note?: string;
}

export interface ConsultationValidationError {
  field: keyof ConsultationFormInput;
  message: string;
}

export interface ConsultationValidationResult {
  valid: boolean;
  errors: ConsultationValidationError[];
}

function buildSamplePreferencesForTemplate(template: ItineraryTemplate): TravelPreferences {
  return {
    ...createInitialJourneyPreferences(),
    companion: template.suitableCompanions[0] ?? 'friends',
    adults: template.sampleGroupSize,
    children: 0,
    duration: template.duration.preset,
    durationSpec: template.duration,
    origin: template.defaultOrigin,
    transport: template.defaultTransport,
    accommodation: template.defaultAccommodation,
    interests: template.interests.slice(0, 3),
    style: template.styles[0] ?? 'balanced',
    usePassportHistoryConsent: false,
  };
}

/**
 * Builds a privacy-safe share URL encoding ONLY non-PII trip parameters:
 * `c` (companion), `a` (adults), `ch` (children), `d` (duration preset),
 * `days`, `n` (nights), `hs` (half-day session), `tr` (transport),
 * `ac` (accommodation), `rm` (room preference), `o` (origin).
 *
 * Explicitly EXCLUDES: contactName, phoneOrEmailDemo, accommodationAddress,
 * originDetail, note, childAges, priorVisitedDestinationIds, usePassportHistoryConsent.
 */
export function buildJourneyShareUrl(
  template: ItineraryTemplate,
  preferences: TravelPreferences,
  costOptions: JourneyCostEstimateOptions = {},
  baseHref?: string,
): BuiltShareLink {
  const params = new URLSearchParams();

  if (VALID_COMPANIONS.has(preferences.companion)) {
    params.set('c', preferences.companion);
  }
  const adults = Number.isInteger(preferences.adults) ? Math.min(200, Math.max(0, preferences.adults)) : template.sampleGroupSize;
  const children = Number.isInteger(preferences.children) ? Math.min(200, Math.max(0, preferences.children)) : 0;
  params.set('a', String(adults));
  if (children > 0) params.set('ch', String(children));

  if (VALID_DURATIONS.has(preferences.duration)) {
    params.set('d', preferences.duration);
  }
  if (preferences.duration === 'custom' && preferences.durationSpec) {
    params.set('days', String(Math.min(14, Math.max(1, preferences.durationSpec.days))));
    params.set('n', String(Math.min(14, Math.max(0, preferences.durationSpec.nights))));
  }
  if (
    preferences.duration === 'half-day' &&
    preferences.durationSpec?.halfDaySession &&
    VALID_HALF_DAY.has(preferences.durationSpec.halfDaySession)
  ) {
    params.set('hs', preferences.durationSpec.halfDaySession);
  }
  if (VALID_TRANSPORTS.has(preferences.transport)) {
    params.set('tr', preferences.transport);
  }
  if (
    isOvernightTrip(preferences.duration, preferences.durationSpec) &&
    preferences.accommodation &&
    VALID_ACCOMMODATIONS.has(preferences.accommodation)
  ) {
    params.set('ac', preferences.accommodation);
  }
  if (costOptions.roomPreference && costOptions.roomPreference !== 'default' && VALID_ROOM_PREFS.has(costOptions.roomPreference)) {
    params.set('rm', costOptions.roomPreference);
  }
  if (VALID_ORIGINS.has(preferences.origin)) {
    params.set('o', preferences.origin);
  }

  const query = params.toString();
  const slugOrId = template.slug ?? template.id;
  const routePath = `/hanh-trinh/${slugOrId}${query ? `?${query}` : ''}`;

  const rawBase =
    baseHref ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://example.invalid/BaVi-Travel/');
  const cleanBase = rawBase.split('#')[0];
  const url = `${cleanBase}#${routePath}`;

  return {
    url,
    routePath,
    payload: {
      templateId: template.id,
      title: template.title,
      durationLabel: formatTripDuration(template.duration),
      sampleGroupSize: template.sampleGroupSize,
      samplePerPersonCost: template.samplePerPersonCost,
      routePath,
    },
  };
}

/**
 * Safely parses and validates non-PII share query params for a template detail route.
 * Unknown, tampered, or out-of-range params fall back to template sample defaults safely.
 */
export function parseJourneyShareParams(
  search: string,
  template: ItineraryTemplate,
): ParsedShareParamsResult {
  const basePrefs = buildSamplePreferencesForTemplate(template);
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const knownKeys = ['c', 'a', 'ch', 'd', 'days', 'n', 'hs', 'tr', 'ac', 'rm', 'o'];
  const hasShareParams = knownKeys.some((key) => params.has(key));

  if (!hasShareParams) {
    return {
      hasShareParams: false,
      hadInvalidParams: false,
      preferences: basePrefs,
      costOptions: {},
    };
  }

  let hadInvalidParams = false;
  const nextPrefs: TravelPreferences = { ...basePrefs };
  const nextCostOptions: JourneyCostEstimateOptions = {};

  const parseIntParam = (key: string, min: number, max: number): number | undefined => {
    const raw = params.get(key);
    if (raw === null) return undefined;
    if (!/^\d+$/.test(raw)) {
      hadInvalidParams = true;
      return undefined;
    }
    const num = Number(raw);
    if (!Number.isInteger(num) || num < min || num > max) {
      hadInvalidParams = true;
      return undefined;
    }
    return num;
  };

  const c = params.get('c');
  if (c !== null) {
    if (VALID_COMPANIONS.has(c)) {
      nextPrefs.companion = c;
    } else {
      hadInvalidParams = true;
    }
  }

  const adults = parseIntParam('a', 0, 200);
  const children = parseIntParam('ch', 0, 200);
  if (adults !== undefined || children !== undefined) {
    const resolvedAdults = adults ?? basePrefs.adults;
    const resolvedChildren = children ?? 0;
    if (resolvedAdults + resolvedChildren <= 0) {
      hadInvalidParams = true;
    } else {
      nextPrefs.adults = resolvedAdults;
      nextPrefs.children = resolvedChildren;
    }
  }

  const d = params.get('d');
  if (d !== null) {
    if (VALID_DURATIONS.has(d)) {
      const preset = d as TripDurationPreset;
      nextPrefs.duration = preset;
      if (preset === 'custom') {
        const days = parseIntParam('days', 1, 14);
        const nights = parseIntParam('n', 0, 14);
        if (days !== undefined && nights !== undefined && nights <= days) {
          nextPrefs.durationSpec = { preset: 'custom', days, nights };
        } else {
          hadInvalidParams = true;
          nextPrefs.duration = basePrefs.duration;
          nextPrefs.durationSpec = basePrefs.durationSpec;
        }
      } else if (preset === 'half-day') {
        const hs = params.get('hs');
        if (hs !== null && !VALID_HALF_DAY.has(hs)) {
          hadInvalidParams = true;
        }
        nextPrefs.durationSpec = {
          preset: 'half-day',
          days: 1,
          nights: 0,
          halfDaySession: hs && VALID_HALF_DAY.has(hs) ? (hs as 'morning' | 'afternoon') : template.halfDaySession,
        };
      } else {
        const presetDays: Record<Exclude<TripDurationPreset, 'custom' | 'half-day'>, { days: number; nights: number }> = {
          'one-day': { days: 1, nights: 0 },
          'two-days': { days: 2, nights: 1 },
          'three-days': { days: 3, nights: 2 },
          'four-days': { days: 4, nights: 3 },
        };
        nextPrefs.durationSpec = { preset, ...presetDays[preset] };
      }
    } else {
      hadInvalidParams = true;
    }
  }

  const tr = params.get('tr');
  if (tr !== null) {
    if (VALID_TRANSPORTS.has(tr)) {
      nextPrefs.transport = tr;
    } else {
      hadInvalidParams = true;
    }
  }

  const ac = params.get('ac');
  if (ac !== null) {
    if (VALID_ACCOMMODATIONS.has(ac)) {
      if (isOvernightTrip(nextPrefs.duration, nextPrefs.durationSpec)) {
        nextPrefs.accommodation = ac;
      }
    } else {
      hadInvalidParams = true;
    }
  }

  const rm = params.get('rm');
  if (rm !== null) {
    if (VALID_ROOM_PREFS.has(rm)) {
      nextCostOptions.roomPreference = rm as 'default' | 'double-room' | 'family-room';
    } else {
      hadInvalidParams = true;
    }
  }

  const o = params.get('o');
  if (o !== null) {
    if (VALID_ORIGINS.has(o)) {
      nextPrefs.origin = o;
    } else {
      hadInvalidParams = true;
    }
  }

  return {
    hasShareParams: true,
    hadInvalidParams,
    fallbackNotice: hadInvalidParams
      ? 'Một số tham số trong liên kết chia sẻ không hợp lệ và đã được đưa về giá trị mẫu an toàn.'
      : undefined,
    preferences: nextPrefs,
    costOptions: nextCostOptions,
  };
}

/** Validates simulated consultation request inputs (local demo only — never transmitted). */
export function validateConsultationDraftInput(
  input: ConsultationFormInput,
): ConsultationValidationResult {
  const errors: ConsultationValidationError[] = [];
  const name = input.contactName.trim();
  if (name.length < 2) {
    errors.push({ field: 'contactName', message: 'Vui lòng nhập họ tên (tối thiểu 2 ký tự).' });
  } else if (name.length > 100) {
    errors.push({ field: 'contactName', message: 'Họ tên không vượt quá 100 ký tự.' });
  }

  const contact = input.phoneOrEmailDemo.trim().replace(/\s+/g, '');
  if (!contact) {
    errors.push({ field: 'phoneOrEmailDemo', message: 'Vui lòng nhập số điện thoại hoặc email minh họa.' });
  } else if (!VN_PHONE_PATTERN.test(contact) && !EMAIL_PATTERN.test(contact)) {
    errors.push({
      field: 'phoneOrEmailDemo',
      message: 'Định dạng số điện thoại (VD: 0912345678) hoặc email chưa hợp lệ.',
    });
  }

  if (!Number.isInteger(input.groupSize) || input.groupSize < 1 || input.groupSize > 200) {
    errors.push({ field: 'groupSize', message: 'Số lượng khách phải từ 1 đến 200 người.' });
  }

  if (input.preferredDate && !DATE_PATTERN.test(input.preferredDate.trim())) {
    errors.push({ field: 'preferredDate', message: 'Ngày dự kiến không đúng định dạng YYYY-MM-DD.' });
  }

  if (input.note && input.note.length > 500) {
    errors.push({ field: 'note', message: 'Ghi chú không vượt quá 500 ký tự.' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
