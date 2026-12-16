import { describe, expect, it } from 'vitest';
import {
  CONFIRMED_GAME_IDS,
  DESTINATION_BY_ID,
  DESTINATION_REGISTRY,
  GAME_DEFINITIONS,
  JOURNEY_MAX_RESULTS,
  JOURNEY_SCORE_WEIGHTS,
  LUCKY_BLESSINGS,
  LUCKY_TREE_RULES,
  PASSPORT_MILESTONES,
  STAMP_REGISTRY,
  VOUCHER_IDS,
} from '../src/constants';
import type { ItineraryTemplate, TravelPreferences } from '../src/types';
import {
  buildNv20ClaimKey,
  formatDateVi,
  formatDurationMinutes,
  formatTripDuration,
  formatVnd,
  getParentDestinationId,
  isDestinationId,
  isGameId,
  isStampId,
  isValidTripDurationSpec,
  isVoucherId,
  normalizeTripDurationSpec,
  resolveEffectiveFeeDestinationIds,
  toLocalDateKey,
} from '../src/utils';

describe('shared data contracts & canonical IDs', () => {
  it('defines 20 unique D01–D20 destination IDs and valid parent references', () => {
    expect(DESTINATION_REGISTRY).toHaveLength(20);
    const ids = DESTINATION_REGISTRY.map((d) => d.id);
    const slugs = DESTINATION_REGISTRY.map((d) => d.slug);
    expect(new Set(ids).size).toBe(20);
    expect(new Set(slugs).size).toBe(20);

    for (const item of DESTINATION_REGISTRY) {
      expect(isDestinationId(item.id)).toBe(true);
      if (item.parentId) {
        expect(item.parentId).not.toBe(item.id);
        expect(DESTINATION_BY_ID[item.parentId]).toBeDefined();
      }
    }

    expect(getParentDestinationId('D02')).toBe('D01');
    expect(getParentDestinationId('D03')).toBe('D01');
    expect(getParentDestinationId('D04')).toBe('D01');
    expect(getParentDestinationId('D01')).toBeUndefined();
  });

  it('prevents double-counting parent & child entrance fees', () => {
    expect(resolveEffectiveFeeDestinationIds(['D01', 'D02', 'D03', 'D04'])).toEqual(['D01']);
    expect(resolveEffectiveFeeDestinationIds(['D02', 'D04', 'D13'])).toEqual(['D01', 'D13']);
  });

  it('maps all 12 stamps P01–P12 to valid stable destinationIds', () => {
    expect(STAMP_REGISTRY).toHaveLength(12);
    const stampIds = STAMP_REGISTRY.map((s) => s.id);
    const destIds = STAMP_REGISTRY.map((s) => s.destinationId);
    expect(new Set(stampIds).size).toBe(12);
    expect(new Set(destIds).size).toBe(12);
    for (const stamp of STAMP_REGISTRY) {
      expect(isStampId(stamp.id)).toBe(true);
      expect(isDestinationId(stamp.destinationId)).toBe(true);
    }
  });

  it('supports BV30 (4 days 3 nights) and custom multi-day trip durations', () => {
    const bv30Prefs: TravelPreferences = {
      companion: 'friends',
      adults: 4,
      children: 0,
      duration: 'four-days',
      durationSpec: { preset: 'four-days', days: 4, nights: 3 },
      interests: ['nature', 'heritage', 'resort-wellness'],
      transport: 'car',
      origin: 'hanoi-center',
      style: 'balanced',
      accommodation: 'homestay',
    };

    const bv30Template: ItineraryTemplate = {
      id: 'BV30',
      title: 'Sống chậm giữa miền xanh Ba Vì',
      tagline: 'Bốn ngày để cảm nhận trọn vẹn một vùng đất.',
      summary: 'Khung 4 ngày 3 đêm kết hợp Vườn quốc gia, Đền Hạ/Trung, K9, Bản Miền, Ba Trại và Hồ Suối Hai.',
      duration: { preset: 'four-days', days: 4, nights: 3 },
      sampleGroupSize: 4,
      samplePerPersonCost: 3000000,
      suitableCompanions: ['solo', 'couple', 'friends'],
      interests: ['nature', 'heritage', 'resort-wellness'],
      styles: ['balanced'],
      defaultTransport: 'car',
      defaultOrigin: 'hanoi-center',
      defaultAccommodation: 'homestay',
      destinationIds: ['D01', 'D12', 'D11', 'D09', 'D14', 'D13', 'D08'],
      days: [],
      notes: [],
      weatherFallback: 'Nghỉ ngơi tại homestay nếu không thể dạo hồ.',
    };

    const customFiveDays = formatTripDuration({ preset: 'custom', days: 5, nights: 4 });

    expect(bv30Prefs.duration).toBe('four-days');
    expect(formatTripDuration(bv30Template.duration)).toBe('4 ngày 3 đêm');
    expect(customFiveDays).toBe('5 ngày 4 đêm');
    expect(formatTripDuration({ preset: 'half-day', days: 1, nights: 0, halfDaySession: 'morning' })).toBe(
      'Nửa ngày (buổi sáng)',
    );
  });

  it('enforces Phase 03.1 confirmed game, Hái lộc, NV20 & scoring constants', () => {
    expect(CONFIRMED_GAME_IDS).toEqual(['bavi-quiz', 'landmark-guess', 'bavi-farm']);
    expect(GAME_DEFINITIONS).toHaveLength(3);
    expect(isGameId('bavi-quiz')).toBe(true);
    expect(isGameId('du-khach-xanh')).toBe(false);

    expect(LUCKY_TREE_RULES.XU_PER_PICK).toBe(10);
    expect(LUCKY_TREE_RULES.MAX_DAILY_PICKS).toBe(25);
    expect(LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS).toBe(20);
    expect(LUCKY_TREE_RULES.NV20_BONUS_XU).toBe(250);
    expect(LUCKY_TREE_RULES.NV20_MAX_CLAIMS_PER_DAY).toBe(1);
    expect(LUCKY_TREE_RULES.AUTO_GRANT_DAILY_TURNS).toBe(false);
    expect(LUCKY_BLESSINGS).toHaveLength(8);
    expect(PASSPORT_MILESTONES).toHaveLength(5);

    const calcLuckyTotal = (turns: number) =>
      turns * LUCKY_TREE_RULES.XU_PER_PICK +
      (turns >= LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS ? LUCKY_TREE_RULES.NV20_BONUS_XU : 0);

    expect(calcLuckyTotal(19)).toBe(190);
    expect(calcLuckyTotal(20)).toBe(450);
    expect(calcLuckyTotal(21)).toBe(460);
    expect(calcLuckyTotal(25)).toBe(500);

    const totalWeight = Object.values(JOURNEY_SCORE_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(totalWeight).toBe(100);
    expect(JOURNEY_MAX_RESULTS).toBe(3);
  });

  it('formats VND, vi-VN dates, durations, and deterministic NV20 keys', () => {
    expect(formatVnd(325000)).toBe('325.000 VNĐ');
    expect(formatDateVi('2026-10-04')).toBe('04/10/2026');
    expect(formatDurationMinutes(90)).toBe('1 giờ 30 phút');
    expect(formatDurationMinutes(120)).toBe('2 giờ');
    expect(toLocalDateKey(new Date(2026, 11, 16))).toBe('2026-12-16');
    expect(buildNv20ClaimKey('user-1', '2026-12-16')).toBe('bavi-v1:nv20:2026-12-16:user-1');
  });

  it('defines 20 canonical voucher IDs V01–V20 with type guard', () => {
    expect(VOUCHER_IDS).toHaveLength(20);
    expect(new Set(VOUCHER_IDS).size).toBe(20);
    expect(isVoucherId('V01')).toBe(true);
    expect(isVoucherId('V20')).toBe(true);
    expect(isVoucherId('V21')).toBe(false);
    expect(isVoucherId(123)).toBe(false);
  });

  it('validates and normalizes trip durations while rejecting negative or contradictory specs', () => {
    expect(isValidTripDurationSpec({ preset: 'half-day', days: 1, nights: 0 })).toBe(true);
    expect(isValidTripDurationSpec({ preset: 'four-days', days: 4, nights: 3 })).toBe(true);
    expect(isValidTripDurationSpec({ preset: 'custom', days: 5, nights: 4 })).toBe(true);

    expect(isValidTripDurationSpec({ preset: 'custom', days: -1, nights: 0 })).toBe(false);
    expect(isValidTripDurationSpec({ preset: 'custom', days: 0, nights: 0 })).toBe(false);
    expect(isValidTripDurationSpec({ preset: 'custom', days: 2, nights: -1 })).toBe(false);
    expect(isValidTripDurationSpec({ preset: 'custom', days: 2, nights: 3 })).toBe(false);
    expect(isValidTripDurationSpec({ preset: 'one-day', days: 4, nights: 3 })).toBe(false);

    expect(normalizeTripDurationSpec('half-day')).toEqual({
      preset: 'half-day',
      days: 1,
      nights: 0,
    });
    expect(normalizeTripDurationSpec('four-days')).toEqual({
      preset: 'four-days',
      days: 4,
      nights: 3,
    });
    expect(
      normalizeTripDurationSpec('custom', { preset: 'custom', days: 6, nights: 5 }),
    ).toEqual({ preset: 'custom', days: 6, nights: 5 });

    expect(() =>
      normalizeTripDurationSpec('one-day', { preset: 'four-days', days: 4, nights: 3 }),
    ).toThrow(RangeError);
    expect(() => normalizeTripDurationSpec('custom')).toThrow(RangeError);
    expect(() => formatTripDuration({ preset: 'custom', days: -1, nights: 0 })).toThrow(RangeError);
  });

  it('flips toLocalDateKey and buildNv20ClaimKey cleanly across the 23:59 -> 00:00 local midnight boundary', () => {
    const beforeMidnight = new Date(2026, 11, 16, 23, 59, 59);
    const afterMidnight = new Date(2026, 11, 17, 0, 0, 0);

    const keyBefore = toLocalDateKey(beforeMidnight);
    const keyAfter = toLocalDateKey(afterMidnight);

    expect(keyBefore).toBe('2026-12-16');
    expect(keyAfter).toBe('2026-12-17');
    expect(buildNv20ClaimKey('user-1', keyBefore)).toBe('bavi-v1:nv20:2026-12-16:user-1');
    expect(buildNv20ClaimKey('user-1', keyAfter)).toBe('bavi-v1:nv20:2026-12-17:user-1');
    expect(() => toLocalDateKey(new Date('invalid'))).toThrow(RangeError);
  });
});
