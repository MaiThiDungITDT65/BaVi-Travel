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

  it('references only valid D01–D20 destinations, pending GPS waypoints, and pending asset slots', () => {
    for (const template of ITINERARY_TEMPLATES) {
      expect(template.coverSlotId).toBeTruthy();
      const coverSlot = getJourneyAssetSlot(template.coverSlotId);
      expect(ASSET_REGISTRY[coverSlot.id]).toBeDefined();
      expect(coverSlot.status).toBe('pending');
      expect(coverSlot.src).toBeNull();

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

    expect(ASSET_REGISTRY['journey.hero'].status).toBe('pending');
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
});
