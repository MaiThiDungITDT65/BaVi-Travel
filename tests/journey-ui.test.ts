import { describe, expect, it } from 'vitest';
import { JOURNEY_COST_DISCLAIMER } from '../src/constants';
import { EXPLORE_DESTINATION_BY_ID } from '../src/data/destinations';
import { findItineraryByIdOrSlug, ITINERARY_BY_ID, ITINERARY_TEMPLATES } from '../src/data/itineraries';
import {
  createInitialJourneyPreferences,
  estimateJourneyCost,
  getVisibleQuestions,
  recommendJourneys,
  toTravelCostContract,
} from '../src/features/journey/engine';
import type { DestinationId } from '../src/types';
import { isDestinationId } from '../src/utils';

describe('Phase 07.3 — Journey UI integration contracts & detail routing', () => {
  it('resolves every canonical BV01–BV30 itinerary by both ID and slug for detail routes', () => {
    for (const template of ITINERARY_TEMPLATES) {
      expect(findItineraryByIdOrSlug(template.id)?.id).toBe(template.id);
      if (template.slug) {
        expect(findItineraryByIdOrSlug(template.slug)?.id).toBe(template.id);
      }
    }
    expect(findItineraryByIdOrSlug('khong-ton-tai')).toBeUndefined();
  });

  it('links all canonical destination waypoints in the route map to valid Explore slugs', () => {
    for (const template of ITINERARY_TEMPLATES) {
      for (const wp of template.mapWaypoints ?? []) {
        expect(wp.coordinatesStatus).toBe('pending');
        if (wp.destinationId && isDestinationId(wp.destinationId)) {
          const dest = EXPLORE_DESTINATION_BY_ID[wp.destinationId as DestinationId];
          expect(dest?.slug).toBeTruthy();
        }
      }
    }
  });

  it('hides accommodation in step 3 for day trips, shows it for overnight, and never shows match percentage', () => {
    const dayStep3 = getVisibleQuestions({ duration: 'one-day' }, 3);
    expect(dayStep3.some((q) => q.id === 'accommodation')).toBe(false);

    const overnightStep3 = getVisibleQuestions({ duration: 'two-days' }, 3);
    expect(overnightStep3.some((q) => q.id === 'accommodation')).toBe(true);

    const result = recommendJourneys({
      ...createInitialJourneyPreferences(),
      companion: 'friends',
      adults: 4,
      duration: 'one-day',
    });
    expect(result.showMatchPercentage).toBe(false);
    expect(result.recommendations.length).toBeLessThanOrEqual(3);
    const allReasons = result.recommendations.flatMap((r) => r.score.matchReasons).join(' ');
    expect(allReasons).not.toMatch(/nhóm (solo|couple|family|friends|school|corporate)\b/);
  });

  it('preserves partial pending cost separation and mandatory disclaimer for UI breakdown', () => {
    const partial = estimateJourneyCost(ITINERARY_BY_ID.BV03, {
      companion: 'friends',
      adults: 4,
      children: 0,
      duration: 'one-day',
      origin: 'hanoi-center',
      interests: ['nature'],
      style: 'balanced',
      transport: 'car',
    });
    const contract = toTravelCostContract(partial);
    expect(contract.hasPendingItems).toBe(true);
    expect(contract.perPersonEstimated).toBe(270000);
    expect(contract.estimateDisclaimer).toBe(JOURNEY_COST_DISCLAIMER);
    expect(contract.items.some((i) => i.pendingConfirmation && i.perPersonAmount === undefined)).toBe(true);
  });
});
