import { describe, expect, it } from 'vitest';
import { ASSET_REGISTRY, getJourneyAssetSlot } from '../src/config/assets';
import {
  CANONICAL_ITINERARY_IDS,
  JOURNEY_BUDGET_RANGES,
  JOURNEY_COST_DISCLAIMER,
  JOURNEY_EXCEPTION_MESSAGES,
  JOURNEY_QA_MATRIX,
  JOURNEY_QUESTIONNAIRE,
  JOURNEY_SCORE_WEIGHTS,
  JOURNEY_SCORING_CRITERIA,
  JOURNEY_SUGGEST_DEFAULTS,
  JOURNEY_WEATHER_RULES,
} from '../src/constants';
import { EXPLORE_DESTINATION_BY_ID } from '../src/data/destinations';
import {
  findItineraryByIdOrSlug,
  getItinerariesByDuration,
  ITINERARY_BY_ID,
  ITINERARY_TEMPLATES,
  sumTemplateCostItems,
} from '../src/data/itineraries';
import type { CanonicalItineraryTemplateId, DestinationId } from '../src/types';
import { isDestinationId, isValidTripDurationSpec } from '../src/utils';

describe('Phase 07.1 — Ba Vì Journey data contracts & 30-itinerary dataset', () => {
  it('defines all 30 unique BV01–BV30 itineraries matching the duration breakdown', () => {
    expect(ITINERARY_TEMPLATES).toHaveLength(30);
    expect(CANONICAL_ITINERARY_IDS).toHaveLength(30);

    const ids = ITINERARY_TEMPLATES.map((t) => t.id);
    const slugs = ITINERARY_TEMPLATES.map((t) => t.slug);
    expect(new Set(ids).size).toBe(30);
    expect(new Set(slugs).size).toBe(30);
    expect(ids).toEqual([...CANONICAL_ITINERARY_IDS]);

    expect(getItinerariesByDuration('half-day')).toHaveLength(5);
    expect(getItinerariesByDuration('one-day')).toHaveLength(10);
    expect(getItinerariesByDuration('two-days')).toHaveLength(8);
    expect(getItinerariesByDuration('three-days')).toHaveLength(6);
    expect(getItinerariesByDuration('four-days')).toHaveLength(1);

    const bv30 = ITINERARY_BY_ID.BV30;
    expect(bv30.duration).toEqual({ preset: 'four-days', days: 4, nights: 3 });
    expect(bv30.days).toHaveLength(4);
  });

  it('has valid required fields, durations, days, stops, and exact itemized cost sums', () => {
    for (const template of ITINERARY_TEMPLATES) {
      expect(template.title.trim().length).toBeGreaterThan(0);
      expect(template.tagline.trim().length).toBeGreaterThan(0);
      expect(template.summary.trim().length).toBeGreaterThan(0);
      expect(isValidTripDurationSpec(template.duration)).toBe(true);
      expect(template.days).toHaveLength(template.duration.days);
      expect(template.sampleGroupSize).toBeGreaterThan(0);
      expect(template.samplePerPersonCost).toBeGreaterThan(0);
      expect(template.sampleGroupTotalCost).toBe(
        template.samplePerPersonCost * template.sampleGroupSize,
      );
      expect(template.costDisclaimer).toBe(JOURNEY_COST_DISCLAIMER);
      expect(template.costItems && template.costItems.length > 0).toBe(true);
      expect(sumTemplateCostItems(template)).toBe(template.samplePerPersonCost);
      expect(template.weatherFallback.trim().length).toBeGreaterThan(0);
      expect(template.verificationStatus).toBe('estimated');

      for (const day of template.days) {
        expect(day.stops.length).toBeGreaterThan(0);
        for (const stop of day.stops) {
          expect(stop.start).toMatch(/^\d{2}:\d{2}$/);
          expect(stop.end).toMatch(/^\d{2}:\d{2}$/);
          expect(stop.label.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('references only valid D01–D20 destinations, pending GPS waypoints, and valid asset slots', () => {
    for (const template of ITINERARY_TEMPLATES) {
      expect(template.coverSlotId).toBeTruthy();
      const coverSlot = getJourneyAssetSlot(template.coverSlotId);
      expect(ASSET_REGISTRY[coverSlot.id]).toBeDefined();
      if (
        coverSlot.id === 'destination.D02' ||
        coverSlot.id === 'destination.D03' ||
        coverSlot.id === 'destination.D16' ||
        coverSlot.id === 'destination.D19'
      ) {
        expect(coverSlot.status).toBe('pending');
        expect(coverSlot.src).toBeNull();
      } else {
        expect(coverSlot.status).toBe('ready');
        expect(coverSlot.src).toBeTruthy();
      }

      expect(template.destinationIds.length).toBeGreaterThan(0);
      for (const destId of template.destinationIds) {
        expect(isDestinationId(destId)).toBe(true);
        expect(EXPLORE_DESTINATION_BY_ID[destId as DestinationId]).toBeDefined();
      }

      for (const day of template.days) {
        for (const stop of day.stops) {
          if (stop.destinationId) {
            expect(isDestinationId(stop.destinationId)).toBe(true);
            expect(EXPLORE_DESTINATION_BY_ID[stop.destinationId as DestinationId]).toBeDefined();
          }
        }
      }

      for (const wp of template.mapWaypoints ?? []) {
        expect(wp.coordinatesStatus).toBe('pending');
        expect(wp.latitude).toBeUndefined();
        expect(wp.longitude).toBeUndefined();
        if (wp.destinationId) {
          expect(isDestinationId(wp.destinationId)).toBe(true);
        }
      }

      for (const seg of template.segments ?? []) {
        expect(seg.isEstimate).toBe(true);
        expect(seg.distanceKm).toBeUndefined();
        expect(seg.estimatedMinutes).toBeUndefined();
      }
    }

    expect(ASSET_REGISTRY['journey.hero'].status).toBe('ready');
    expect(ASSET_REGISTRY['journey.hero'].src).toBeTruthy();
    expect(ASSET_REGISTRY['journey.map.placeholder'].status).toBe('pending');
  });

  it('validates questionnaire, 100-point rubric, exceptions, defaults, and QA matrix contracts', () => {
    const totalScore = JOURNEY_SCORING_CRITERIA.reduce((sum, c) => sum + c.maxPoints, 0);
    expect(totalScore).toBe(100);
    for (const criterion of JOURNEY_SCORING_CRITERIA) {
      expect(criterion.maxPoints).toBe(JOURNEY_SCORE_WEIGHTS[criterion.key]);
    }

    const accommodationQ = JOURNEY_QUESTIONNAIRE.find((q) => q.id === 'accommodation');
    expect(accommodationQ?.conditionalOn).toBe('overnight');
    expect(accommodationQ?.required).toBe(false);

    expect(JOURNEY_BUDGET_RANGES).toHaveLength(6);
    expect(JOURNEY_EXCEPTION_MESSAGES.length).toBeGreaterThanOrEqual(5);
    expect(JOURNEY_WEATHER_RULES).toHaveLength(4);
    expect(JOURNEY_SUGGEST_DEFAULTS).toHaveLength(6);

    for (const rule of JOURNEY_SUGGEST_DEFAULTS) {
      for (const id of rule.referenceTemplateIds) {
        expect(ITINERARY_BY_ID[id]).toBeDefined();
      }
    }

    for (const row of Object.values(JOURNEY_QA_MATRIX)) {
      for (const id of Object.values(row) as CanonicalItineraryTemplateId[]) {
        expect(ITINERARY_BY_ID[id]).toBeDefined();
      }
    }
  });

  it('looks up itineraries by ID or slug and handles missing entries safely', () => {
    expect(findItineraryByIdOrSlug('BV03')?.title).toBe('Một ngày giữa sắc xanh Ba Vì');
    expect(findItineraryByIdOrSlug('bv30')?.duration.days).toBe(4);
    const bv01 = ITINERARY_BY_ID.BV01;
    expect(findItineraryByIdOrSlug(bv01.slug)?.id).toBe('BV01');
    expect(findItineraryByIdOrSlug('BV99')).toBeUndefined();
    expect(findItineraryByIdOrSlug('')).toBeUndefined();
  });

  it('encodes key Section 09 edge cases cleanly in the dataset', () => {
    expect(ITINERARY_BY_ID.BV01.halfDaySession).toBe('morning');
    expect(ITINERARY_BY_ID.BV02.halfDaySession).toBe('afternoon');
    expect(ITINERARY_BY_ID.BV13.halfDaySession).toBe('afternoon');
    expect(ITINERARY_BY_ID.BV20.isSeasonal).toBe(true);
    expect(ITINERARY_BY_ID.BV12.involvesStairs).toBe(true);
    expect(ITINERARY_BY_ID.BV07.samplePerPersonCost).toBe(500000);
    expect(ITINERARY_BY_ID.BV05.samplePerPersonCost).toBe(530000);
  });

  it('prevents false-positive D01/D19 mappings and keeps refined destination links synchronized (Phase 07.1.1)', () => {
    // False-positive D01 from generic word "vườn" must not recur anywhere in BV01–BV30
    for (const template of ITINERARY_TEMPLATES) {
      for (const day of template.days) {
        for (const stop of day.stops) {
          const lower = stop.label.toLowerCase();
          if (lower.includes('vườn dược liệu') || lower.includes('dạo vườn')) {
            expect(stop.destinationId).not.toBe('D01');
          }
        }
      }
    }

    // BV07 & BV15: Bản Miền medicinal herb garden -> D14, NOT D01
    expect(ITINERARY_BY_ID.BV07.destinationIds).toEqual(['D14', 'D13']);
    expect(ITINERARY_BY_ID.BV07.destinationIds).not.toContain('D01');
    expect(ITINERARY_BY_ID.BV15.destinationIds).toEqual(['D14']);
    expect(ITINERARY_BY_ID.BV15.destinationIds).not.toContain('D01');

    // BV12: Day 3 medicinal herb garden stop -> D14 (D01 remains valid from Day 2 National Park)
    const bv12Day3Herb = ITINERARY_BY_ID.BV12.days[2].stops.find((st) =>
      st.label.toLowerCase().includes('vườn dược liệu'),
    );
    expect(bv12Day3Herb?.destinationId).toBe('D14');
    expect(ITINERARY_BY_ID.BV12.destinationIds).toContain('D01');

    // BV24: Romantic resort retreat -> D20 (including cover slot), NOT D01
    expect(ITINERARY_BY_ID.BV24.destinationIds).toEqual(['D20']);
    expect(ITINERARY_BY_ID.BV24.destinationIds).not.toContain('D01');
    expect(ITINERARY_BY_ID.BV24.coverSlotId).toBe('destination.D20');
    const bv24Garden = ITINERARY_BY_ID.BV24.days[0].stops.find((st) =>
      st.label.toLowerCase().includes('dạo vườn'),
    );
    expect(bv24Garden?.destinationId).toBe('D20');

    // D19 specialty-shop false positives removed from meals/tea workshops
    const bv02TeaStop = ITINERARY_BY_ID.BV02.days[0].stops.find((st) => st.start === '15:00');
    expect(bv02TeaStop?.destinationId).toBe('D13');
    expect(ITINERARY_BY_ID.BV03.destinationIds).toEqual(['D01', 'D02', 'D04', 'D13', 'D19']);
    const bv03Lunch = ITINERARY_BY_ID.BV03.days[0].stops.find((st) => st.start === '11:30');
    expect(bv03Lunch?.destinationId).toBeUndefined();
    expect(ITINERARY_BY_ID.BV13.destinationIds).toEqual(['D08']);
    expect(ITINERARY_BY_ID.BV13.destinationIds).not.toContain('D19');

    // Missing confirmed destinations added: BV26 (D07 Ao Vua), BV21 & BV27 (D02 Rừng thông)
    expect(ITINERARY_BY_ID.BV26.destinationIds).toEqual(['D15', 'D07', 'D13']);
    const bv26AoVua = ITINERARY_BY_ID.BV26.days[1].stops.find((st) => st.start === '09:00');
    expect(bv26AoVua?.destinationId).toBe('D07');
    expect(ITINERARY_BY_ID.BV21.destinationIds).toEqual(['D01', 'D02', 'D04', 'D20', 'D13']);
    expect(ITINERARY_BY_ID.BV27.destinationIds).toEqual([
      'D01',
      'D02',
      'D04',
      'D20',
      'D05',
      'D13',
      'D19',
    ]);

    // Map waypoints & segments stay synchronized on all 10 refined itineraries
    const refinedExactIds: CanonicalItineraryTemplateId[] = [
      'BV02',
      'BV03',
      'BV07',
      'BV13',
      'BV15',
      'BV21',
      'BV24',
      'BV26',
    ];
    for (const id of refinedExactIds) {
      const tpl = ITINERARY_BY_ID[id];
      const wpIds = (tpl.mapWaypoints ?? []).map((w) => w.destinationId);
      expect(wpIds).toEqual(tpl.destinationIds);
      const expectedPairs = wpIds.slice(0, -1).map((from, idx) => [from, wpIds[idx + 1]]);
      const actualPairs = (tpl.segments ?? []).map((sg) => [sg.fromDestinationId, sg.toDestinationId]);
      expect(actualPairs).toEqual(expectedPairs);
    }

    // BV12 & BV27 include Day 2 return-to-accommodation (D20) waypoint; unique first-seen order matches destinationIds
    for (const id of ['BV12', 'BV27'] as const) {
      const tpl = ITINERARY_BY_ID[id];
      const wpIds = (tpl.mapWaypoints ?? []).map((w) => w.destinationId);
      const uniqueOrder = wpIds.filter((destId, idx) => wpIds.indexOf(destId) === idx);
      expect(uniqueOrder).toEqual(tpl.destinationIds);
      const expectedPairs = wpIds.slice(0, -1).map((from, idx) => [from, wpIds[idx + 1]]);
      const actualPairs = (tpl.segments ?? []).map((sg) => [sg.fromDestinationId, sg.toDestinationId]);
      expect(actualPairs).toEqual(expectedPairs);
    }
  });

  it('keeps all 30 sample per-person costs identical to baseline after mapping fixes', () => {
    const expectedCosts: Record<CanonicalItineraryTemplateId, number> = {
      BV01: 150000,
      BV02: 230000,
      BV03: 325000,
      BV04: 265000,
      BV05: 530000,
      BV06: 310000,
      BV07: 500000,
      BV08: 1350000,
      BV09: 1225000,
      BV10: 1300000,
      BV11: 3810000,
      BV12: 2150000,
      BV13: 170000,
      BV14: 330000,
      BV15: 350000,
      BV16: 280000,
      BV17: 400000,
      BV18: 600000,
      BV19: 700000,
      BV20: 350000,
      BV21: 850000,
      BV22: 800000,
      BV23: 1150000,
      BV24: 2800000,
      BV25: 1400000,
      BV26: 1850000,
      BV27: 1700000,
      BV28: 3700000,
      BV29: 1800000,
      BV30: 3000000,
    };

    for (const template of ITINERARY_TEMPLATES) {
      const id = template.id as CanonicalItineraryTemplateId;
      expect(template.samplePerPersonCost).toBe(expectedCosts[id]);
      expect(sumTemplateCostItems(template)).toBe(expectedCosts[id]);
    }
  });
});
