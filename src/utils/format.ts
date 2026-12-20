import type {
  LocalDateKey,
  Minutes,
  TripDurationPreset,
  TripDurationSpec,
  VndAmount,
} from '../types';

const vndFormatter = new Intl.NumberFormat('vi-VN');
const viDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** Formats an integer VND amount (e.g. `325000` -> `"325.000 VNĐ"`). */
export function formatVnd(amount: VndAmount, unitLabel = 'VNĐ'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${vndFormatter.format(safe)} ${unitLabel}`;
}

/** Formats an ISO date string into `dd/MM/yyyy` (vi-VN), falling back safely on invalid input. */
export function formatDateVi(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return viDateFormatter.format(parsed);
}

/**
 * Returns browser local calendar date key `YYYY-MM-DD` for daily Hái lộc / NV20 counters.
 * Must be used consistently for both `DailyLuckyState.date` and `buildNv20ClaimKey`
 * (relies on runtime local date without assuming a separate timezone).
 */
export function toLocalDateKey(date: Date = new Date()): LocalDateKey {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid Date passed to toLocalDateKey');
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formats duration in minutes (e.g. `90` -> `"1 giờ 30 phút"`). */
export function formatDurationMinutes(minutes: Minutes): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} phút`;
  if (mins === 0) return `${hours} giờ`;
  return `${hours} giờ ${mins} phút`;
}

/** Validates that a `TripDurationSpec` has positive integer days, valid nights, and matches its preset. */
export function isValidTripDurationSpec(spec: TripDurationSpec): boolean {
  if (
    !Number.isInteger(spec.days) ||
    !Number.isInteger(spec.nights) ||
    spec.days < 1 ||
    spec.nights < 0 ||
    spec.nights > spec.days
  ) {
    return false;
  }

  switch (spec.preset) {
    case 'half-day':
    case 'one-day':
      return spec.days === 1 && spec.nights === 0;
    case 'two-days':
      return spec.days === 2;
    case 'three-days':
      return spec.days === 3;
    case 'four-days':
      return spec.days === 4;
    case 'custom':
      return true;
    default:
      return false;
  }
}

/**
 * Resolves and validates `duration` + optional `durationSpec`, preventing negative days
 * or preset/days contradictions (e.g. `duration: 'one-day'` with `preset: 'four-days'`).
 */
export function normalizeTripDurationSpec(
  duration: TripDurationPreset,
  durationSpec?: TripDurationSpec,
): TripDurationSpec {
  if (durationSpec) {
    if (!isValidTripDurationSpec(durationSpec) || durationSpec.preset !== duration) {
      throw new RangeError(
        `Invalid or mismatched TripDurationSpec for duration preset "${duration}"`,
      );
    }
    return durationSpec;
  }

  switch (duration) {
    case 'half-day':
      return { preset: 'half-day', days: 1, nights: 0 };
    case 'one-day':
      return { preset: 'one-day', days: 1, nights: 0 };
    case 'two-days':
      return { preset: 'two-days', days: 2, nights: 1 };
    case 'three-days':
      return { preset: 'three-days', days: 3, nights: 2 };
    case 'four-days':
      return { preset: 'four-days', days: 4, nights: 3 };
    case 'custom':
      throw new RangeError('Explicit valid durationSpec is required for "custom" trip duration');
  }
}

/** Formats flexible trip duration including half-day, 4-day/3-night (BV30), and custom stays. */
export function formatTripDuration(spec: TripDurationSpec): string {
  if (!isValidTripDurationSpec(spec)) {
    throw new RangeError('Invalid TripDurationSpec passed to formatTripDuration');
  }
  if (spec.preset === 'half-day') {
    if (spec.halfDaySession === 'morning') return 'Nửa ngày (buổi sáng)';
    if (spec.halfDaySession === 'afternoon') return 'Nửa ngày (buổi chiều)';
    return 'Nửa ngày';
  }
  if (spec.days === 1 && spec.nights === 0) return '1 ngày';
  if (spec.nights > 0) return `${spec.days} ngày ${spec.nights} đêm`;
  return `${spec.days} ngày`;
}

/** Strips internal `DEMO-` prefixes from voucher or order codes shown on guest-facing UI. */
export function formatPublicCode(code: string): string {
  return code.replace(/^DEMO-/i, '');
}
