import { describe, expect, it } from 'vitest';
import {
  JOURNEY_COST_DISCLAIMER,
  JOURNEY_QA_MATRIX,
  JOURNEY_SCORE_WEIGHTS,
  JOURNEY_SUGGEST_DEFAULTS,
} from '../src/constants';
import { ITINERARY_BY_ID, ITINERARY_TEMPLATES } from '../src/data/itineraries';
import {
  createInitialJourneyPreferences,
  DEFAULT_JOURNEY_SUBSCORING_CONFIG,
  estimateJourneyCost,
  evaluateHardFilters,
  getCoreQuestions,
  getRequiredQuestions,
  getTotalGroupSize,
  getVisibleQuestions,
  getWeatherFallbackRules,
  isOvernightTrip,
  PROVISIONAL_SUBSCORING_NOTICE,
  recommendJourneys,
  resolveBudgetCapPerPerson,
  resolveEffectiveVisitedDestinations,
  scoreTemplate,
  validateJourneyPreferences,
  validateJourneyStep,
} from '../src/features/journey/engine';
import type { CompanionType, ItineraryTemplate, TravelPreferences } from '../src/types';

function makePrefs(overrides: Partial<TravelPreferences> = {}): TravelPreferences {
  return {
    ...createInitialJourneyPreferences(),
    companion: 'friends',
    adults: 4,
    children: 0,
    duration: 'one-day',
    origin: 'hanoi-center',
    budgetTier: 'unspecified',
    interests: ['suggest'],
    style: 'suggest',
    transport: 'suggest',
    ...overrides,
  };
}

describe('Phase 07.2 — Journey Questionnaire, Recommendation & Cost Engines', () => {
  describe('1. Questionnaire Logic & Validation', () => {
    it('defines 3 steps / 6 core questions and shows accommodation only for overnight trips', () => {
      const core = getCoreQuestions();
      expect(core).toHaveLength(6);
      expect(new Set(core.map((q) => q.step))).toEqual(new Set([1, 2, 3]));
      const required = getRequiredQuestions();
      expect(required).toHaveLength(7);
      expect(required.some((q) => q.id === 'departure-origin')).toBe(true);

      expect(isOvernightTrip('half-day')).toBe(false);
      expect(isOvernightTrip('one-day')).toBe(false);
      expect(isOvernightTrip('two-days')).toBe(true);
      expect(isOvernightTrip('three-days')).toBe(true);
      expect(isOvernightTrip('four-days')).toBe(true);
      expect(isOvernightTrip('custom', { preset: 'custom', days: 5, nights: 4 })).toBe(true);
      expect(isOvernightTrip('custom', { preset: 'custom', days: 1, nights: 0 })).toBe(false);

      const dayStep3 = getVisibleQuestions({ duration: 'one-day' }, 3);
      expect(dayStep3.some((q) => q.id === 'accommodation')).toBe(false);

      const overnightStep3 = getVisibleQuestions({ duration: 'two-days' }, 3);
      expect(overnightStep3.some((q) => q.id === 'accommodation')).toBe(true);
    });

    it('rejects missing group size with canonical exception and validates contradictory options', () => {
      const missingGroup = validateJourneyPreferences(makePrefs({ adults: 0, children: 0 }));
      expect(missingGroup.valid).toBe(false);
      expect(missingGroup.errors.some((e) => e.code === 'missing-group-size')).toBe(true);
      expect(missingGroup.exceptions.some((ex) => ex.type === 'missing-group-size')).toBe(true);
      expect(getTotalGroupSize({ adults: -1, children: 2 })).toBe(2);

      // Step-scoped validation only reports step errors
      const step2 = validateJourneyStep(2, makePrefs({ adults: 0, children: 0, interests: [] }));
      expect(step2.valid).toBe(false);
      expect(step2.errors.every((e) => e.field === 'interests' || e.field === 'style')).toBe(true);

      // Contradictory options produce non-blocking warnings
      const alreadyBookedDay = validateJourneyPreferences(
        makePrefs({ duration: 'one-day', accommodation: 'already-booked' }),
      );
      expect(alreadyBookedDay.valid).toBe(true);
      expect(alreadyBookedDay.warnings.some((w) => w.code === 'already-booked-day-trip')).toBe(true);

      const soloMany = validateJourneyPreferences(makePrefs({ companion: 'solo', adults: 3 }));
      expect(soloMany.valid).toBe(true);
      expect(soloMany.warnings.some((w) => w.code === 'companion-group-size-mismatch')).toBe(true);

      const halfDayHanoi = validateJourneyPreferences(
        makePrefs({ duration: 'half-day', origin: 'hanoi-center' }),
      );
      expect(halfDayHanoi.valid).toBe(true);
      expect(halfDayHanoi.warnings.some((w) => w.code === 'half-day-from-hanoi')).toBe(true);
    });

    it('enforces Passport consent gate and allows skipping all optional fields', () => {
      const noConsent = makePrefs({
        usePassportHistoryConsent: false,
        priorVisitedDestinationIds: ['D01', 'D13'],
        departureDate: undefined,
        returnByTime: undefined,
        revisitPreference: undefined,
        specialRequirements: undefined,
      });
      expect(validateJourneyPreferences(noConsent).valid).toBe(true);
      expect(resolveEffectiveVisitedDestinations(noConsent, ['D05', 'D07'])).toEqual([]);

      const withConsent = makePrefs({
        usePassportHistoryConsent: true,
        priorVisitedDestinationIds: ['D01'],
      });
      expect(resolveEffectiveVisitedDestinations(withConsent, ['D05', 'D01'])).toEqual(['D01', 'D05']);

      // Group budget converts to per-person cap
      expect(
        resolveBudgetCapPerPerson(
          makePrefs({ adults: 4, children: 0, budgetPerPerson: 2000000, budgetScope: 'group' }),
        ),
      ).toBe(500000);
    });
  });

  describe('2. Hard Filters & Missing Data Integrity', () => {
    it('enforces strict budget cap without tolerance (BV05 530k rejected under 500k cap)', () => {
      const prefs = makePrefs({
        companion: 'family',
        adults: 4,
        duration: 'one-day',
        budgetPerPerson: 500000,
      });
      const bv05 = ITINERARY_BY_ID.BV05;
      const est = estimateJourneyCost(bv05, prefs);
      const filter = evaluateHardFilters(bv05, prefs, est);
      expect(filter.status).toBe('ineligible');
      expect(filter.rejectedByBudget).toBe(true);

      // Whole recommendation returns budget-mismatch when all matching family one-day options exceed cap
      const strictCap = recommendJourneys(
        makePrefs({
          companion: 'family',
          adults: 4,
          duration: 'one-day',
          budgetPerPerson: 300000,
        }),
      );
      expect(strictCap.recommendations).toHaveLength(0);
      expect(strictCap.exceptions.some((e) => e.type === 'budget-mismatch')).toBe(true);
    });

    it('filters half-day session, return time, stairs accessibility, and mandatory destinations', () => {
      const morningPrefs = makePrefs({
        companion: 'solo',
        adults: 1,
        duration: 'half-day',
        durationSpec: { preset: 'half-day', days: 1, nights: 0, halfDaySession: 'morning' },
        origin: 'bavi-area',
      });
      const bv02Est = estimateJourneyCost(ITINERARY_BY_ID.BV02, morningPrefs);
      expect(evaluateHardFilters(ITINERARY_BY_ID.BV02, morningPrefs, bv02Est).status).toBe('ineligible');

      const earlyReturn = makePrefs({ returnByTime: '15:00' });
      const bv03Est = estimateJourneyCost(ITINERARY_BY_ID.BV03, earlyReturn);
      expect(evaluateHardFilters(ITINERARY_BY_ID.BV03, earlyReturn, bv03Est).status).toBe('ineligible');

      const noStairs = makePrefs({
        companion: 'friends',
        adults: 6,
        duration: 'three-days',
        specialRequirements: ['limited-stairs'],
      });
      const bv12Est = estimateJourneyCost(ITINERARY_BY_ID.BV12, noStairs);
      expect(evaluateHardFilters(ITINERARY_BY_ID.BV12, noStairs, bv12Est).status).toBe('ineligible');

      const mandatoryDest = makePrefs({ companion: 'friends', adults: 4, duration: 'one-day' });
      const bv04Est = estimateJourneyCost(ITINERARY_BY_ID.BV04, mandatoryDest);
      expect(
        evaluateHardFilters(ITINERARY_BY_ID.BV04, mandatoryDest, bv04Est, { destinationIds: ['D13'] })
          .status,
      ).toBe('ineligible');
    });

    it('marks missing GPS, service-group partners, and changed group size as needs-confirmation', () => {
      const prefs = makePrefs({
        companion: 'family',
        adults: 5, // differs from BV05 sampleGroupSize = 4
        duration: 'one-day',
      });
      const bv05 = ITINERARY_BY_ID.BV05;
      const est = estimateJourneyCost(bv05, prefs);
      const filter = evaluateHardFilters(bv05, prefs, est);
      expect(filter.status).toBe('needs-confirmation');
      expect(filter.pendingConfirmations.some((m) => m.includes('GPS'))).toBe(true);
      expect(filter.pendingConfirmations.some((m) => m.includes('5 người'))).toBe(true);
    });
  });

  describe('3. Scoring Rubric, Consent Neutrality, Tie-Breaking & Cardinality', () => {
    it('sources all 8 weights from JOURNEY_SCORE_WEIGHTS summing to 100 and hides percentage', () => {
      const sum = Object.values(DEFAULT_JOURNEY_SUBSCORING_CONFIG.weights).reduce((a, b) => a + b, 0);
      expect(sum).toBe(100);
      expect(DEFAULT_JOURNEY_SUBSCORING_CONFIG.weights).toEqual(JOURNEY_SCORE_WEIGHTS);

      const res = recommendJourneys(makePrefs({ companion: 'friends', adults: 4, duration: 'one-day' }));
      expect(res.showMatchPercentage).toBe(false);
      expect(res.provisionalScoringNotice).toBe(PROVISIONAL_SUBSCORING_NOTICE);
    });

    it('never deducts accommodation points on day trips and never penalizes declining Passport consent', () => {
      const dayPrefs = makePrefs({
        companion: 'friends',
        adults: 4,
        duration: 'one-day',
        usePassportHistoryConsent: false,
      });
      const bv03 = ITINERARY_BY_ID.BV03;
      const est = estimateJourneyCost(bv03, dayPrefs);
      const noConsentScore = scoreTemplate(bv03, dayPrefs, est, {
        passportVisitedIds: ['D01', 'D02', 'D04', 'D13', 'D19'],
      });
      expect(noConsentScore.breakdown.accommodation).toBe(JOURNEY_SCORE_WEIGHTS.accommodation);
      expect(noConsentScore.breakdown.newExperiences).toBe(JOURNEY_SCORE_WEIGHTS.newExperiences);

      // With consent and all destinations visited, newExperiences drops to 0
      const consentedScore = scoreTemplate(
        bv03,
        { ...dayPrefs, usePassportHistoryConsent: true, revisitPreference: 'prefer-new' },
        est,
        { passportVisitedIds: ['D01', 'D02', 'D04', 'D13', 'D19'] },
      );
      expect(consentedScore.breakdown.newExperiences).toBe(0);
    });

    it('breaks ties deterministically by fewer pending confirmations, fewer segments, then ID', () => {
      const baseTemplate = ITINERARY_BY_ID.BV04;
      const cloneA: ItineraryTemplate = {
        ...baseTemplate,
        id: 'BV92',
        segments: [
          { fromLabel: 'A', toLabel: 'B', isEstimate: true },
          { fromLabel: 'B', toLabel: 'C', isEstimate: true },
        ],
        requiresConfirmation: ['Item 1', 'Item 2'],
      };
      const cloneB: ItineraryTemplate = {
        ...baseTemplate,
        id: 'BV91',
        segments: [{ fromLabel: 'A', toLabel: 'B', isEstimate: true }],
        requiresConfirmation: ['Item 1'],
      };
      const cloneC: ItineraryTemplate = {
        ...baseTemplate,
        id: 'BV90',
        segments: [{ fromLabel: 'A', toLabel: 'B', isEstimate: true }],
        requiresConfirmation: ['Item 1'],
      };
      const res = recommendJourneys(
        makePrefs({ companion: 'friends', adults: 2, duration: 'one-day' }),
        { templates: [cloneA, cloneB, cloneC] },
      );
      expect(res.recommendations.map((r) => r.templateId)).toEqual(['BV90', 'BV91', 'BV92']);
    });

    it('returns max 3 recommendations, exactly 1 when only 1 matches, and 0 with no-match exception', () => {
      const friendsOneDay = recommendJourneys(
        makePrefs({ companion: 'friends', adults: 4, duration: 'one-day' }),
      );
      expect(friendsOneDay.recommendations.length).toBeLessThanOrEqual(3);
      expect(friendsOneDay.recommendations.length).toBeGreaterThan(0);

      // Only BV15 matches school + half-day (never pads to 3)
      const schoolHalf = recommendJourneys(
        makePrefs({ companion: 'school', adults: 20, duration: 'half-day', origin: 'bavi-area' }),
      );
      expect(schoolHalf.recommendations).toHaveLength(1);
      expect(schoolHalf.recommendations[0].templateId).toBe('BV15');

      // Impossible mandatory destination triggers no-match
      const noMatch = recommendJourneys(
        makePrefs({ companion: 'school', adults: 20, duration: 'half-day', origin: 'bavi-area' }),
        { mandatory: { destinationIds: ['D05'] } },
      );
      expect(noMatch.recommendations).toHaveLength(0);
      expect(noMatch.exceptions.some((e) => e.type === 'no-match')).toBe(true);
    });
  });

  describe('4. Cost Estimation Engine (BV03, BV08, BV09, BV30 & >4 days)', () => {
    it('calculates BV03 transport switch (motorbike -> car) as 270.000đ/person known + pending car quote', () => {
      const prefs = makePrefs({
        companion: 'friends',
        adults: 4,
        duration: 'one-day',
        transport: 'car',
      });
      const est = estimateJourneyCost(ITINERARY_BY_ID.BV03, prefs);
      expect(est.usesExactSamplePricing).toBe(false);
      expect(est.isCompleteTotal).toBe(false);
      expect(est.knownPerPersonTotal).toBe(270000);
      expect(est.knownGroupTotal).toBe(1080000);
      expect(est.removedItems.map((i) => i.perPersonAmount)).toEqual([50000, 5000]);
      expect(est.pendingItems.some((p) => p.category === 'transport')).toBe(true);
      expect(est.estimateDisclaimer).toBe(JOURNEY_COST_DISCLAIMER);

      // Recommendation attaches missing-transport-cost exception
      const rec = recommendJourneys(prefs, { templates: [ITINERARY_BY_ID.BV03] });
      expect(rec.exceptions.some((e) => e.type === 'missing-transport-cost')).toBe(true);
    });

    it('calculates BV08 already-booked lodging as 1.000.000đ/person remaining', () => {
      const prefs = makePrefs({
        companion: 'couple',
        adults: 2,
        duration: 'two-days',
        transport: 'car',
        accommodation: 'already-booked',
        accommodationAddress: 'Xã Ba Vì, Hà Nội',
      });
      const est = estimateJourneyCost(ITINERARY_BY_ID.BV08, prefs);
      expect(est.isCompleteTotal).toBe(true);
      expect(est.usesExactSamplePricing).toBe(false);
      expect(est.knownPerPersonTotal).toBe(1000000);
      expect(est.knownGroupTotal).toBe(2000000);
      expect(est.removedItems.some((i) => i.category === 'lodging' && i.perPersonAmount === 350000)).toBe(true);
      expect(est.estimateDisclaimer).toBe(JOURNEY_COST_DISCLAIMER);
    });

    it('handles BV09 2 double rooms sample and unquoted vs confirmed family room switch', () => {
      const prefs = makePrefs({
        companion: 'family',
        adults: 2,
        children: 2,
        duration: 'two-days',
        transport: 'car',
        accommodation: 'hotel',
      });
      const sampleEst = estimateJourneyCost(ITINERARY_BY_ID.BV09, prefs);
      expect(sampleEst.usesExactSamplePricing).toBe(true);
      expect(sampleEst.knownPerPersonTotal).toBe(1225000);
      expect(sampleEst.knownGroupTotal).toBe(4900000);
      expect(sampleEst.roomPlan?.doubleRooms).toBe(2);

      // Switch to family room WITHOUT quote -> lodging moved to pendingItems, NOT treated as 0đ
      const unquotedFamily = estimateJourneyCost(ITINERARY_BY_ID.BV09, prefs, {
        roomPreference: 'family-room',
      });
      expect(unquotedFamily.isCompleteTotal).toBe(false);
      expect(unquotedFamily.knownPerPersonTotal).toBe(900000);
      expect(unquotedFamily.pendingItems.some((p) => p.category === 'lodging')).toBe(true);

      // Switch to family room WITH confirmed quote -> complete total with group-shared room item
      const quotedFamily = estimateJourneyCost(ITINERARY_BY_ID.BV09, prefs, {
        roomPreference: 'family-room',
        confirmedFamilyRoomTotal: 1600000,
      });
      expect(quotedFamily.isCompleteTotal).toBe(true);
      expect(quotedFamily.groupSharedItems).toHaveLength(1);
      expect(quotedFamily.knownGroupTotal).toBe(3600000 + 1600000);
      expect(quotedFamily.knownPerPersonTotal).toBe(1300000);
    });

    it('uses BV30 as base for >4 days without inventing extra-day total', () => {
      const overFourPrefs = makePrefs({
        companion: 'friends',
        adults: 4,
        duration: 'custom',
        durationSpec: { preset: 'custom', days: 5, nights: 4 },
        transport: 'car',
        accommodation: 'homestay',
      });
      const est = estimateJourneyCost(ITINERARY_BY_ID.BV30, overFourPrefs);
      expect(est.isCompleteTotal).toBe(false);
      expect(est.knownPerPersonTotal).toBe(3000000);
      expect(est.pendingItems.some((p) => p.label.includes('1 ngày / 1 đêm bổ sung'))).toBe(true);

      const rec = recommendJourneys(overFourPrefs);
      expect(rec.recommendations).toHaveLength(1);
      expect(rec.recommendations[0].templateId).toBe('BV30');
      expect(rec.exceptions.some((e) => e.type === 'over-four-days')).toBe(true);
    });
  });

  describe('5. Weather Rules, 6×4 QA Matrix & Dataset Preservation', () => {
    it('maps weather fallback rules from JOURNEY_WEATHER_RULES for outdoor/farm/camping/team trips', () => {
      expect(getWeatherFallbackRules(ITINERARY_BY_ID.BV02).some((r) => r.activity.includes('Hái chè'))).toBe(true);
      expect(getWeatherFallbackRules(ITINERARY_BY_ID.BV22).some((r) => r.activity.includes('Cắm trại'))).toBe(true);
      expect(getWeatherFallbackRules(ITINERARY_BY_ID.BV19).some((r) => r.activity.includes('Trò chơi tập thể'))).toBe(true);
      expect(getWeatherFallbackRules(ITINERARY_BY_ID.BV04).some((r) => r.activity.includes('Đi rừng'))).toBe(true);
    });

    it('satisfies all 24 cells of JOURNEY_QA_MATRIX (6 companions × 4 standard durations)', () => {
      const companions = Object.keys(JOURNEY_QA_MATRIX) as CompanionType[];
      const durations = ['half-day', 'one-day', 'two-days', 'three-days'] as const;

      for (const companion of companions) {
        for (const duration of durations) {
          const expectedId = JOURNEY_QA_MATRIX[companion][duration];
          const expectedTemplate = ITINERARY_BY_ID[expectedId];
          const prefs = makePrefs({
            companion,
            adults: expectedTemplate.sampleGroupSize,
            children: 0,
            duration,
            origin: expectedTemplate.defaultOrigin,
            interests: ['suggest'],
            style: 'suggest',
            transport: 'suggest',
            budgetTier: 'unspecified',
          });
          const res = recommendJourneys(prefs);
          expect(res.validation.valid).toBe(true);
          expect(res.recommendations.length).toBeGreaterThanOrEqual(1);
          expect(res.recommendations.length).toBeLessThanOrEqual(3);
          const matchedIds = res.recommendations.map((r) => r.templateId);
          expect(matchedIds).toContain(expectedId);
        }
      }
    });

    it('preserves all 30 templates and suggest defaults untouched', () => {
      expect(ITINERARY_TEMPLATES).toHaveLength(30);
      expect(JOURNEY_SUGGEST_DEFAULTS).toHaveLength(6);
      expect(ITINERARY_BY_ID.BV03.samplePerPersonCost).toBe(325000);
      expect(ITINERARY_BY_ID.BV08.samplePerPersonCost).toBe(1350000);
      expect(ITINERARY_BY_ID.BV09.samplePerPersonCost).toBe(1225000);
      expect(ITINERARY_BY_ID.BV30.samplePerPersonCost).toBe(3000000);
    });
  });
});

describe('Phase 08.8 — Journey fallback ranking', () => {
  it('keeps the strict results and cap when any itinerary qualifies', () => {
    const result = recommendJourneys(makePrefs());
    expect(result.recommendations).toHaveLength(3);
    expect(result.fallback).toBeNull();
    expect(recommendJourneys(makePrefs({ adults: 0 })).fallback).toBeNull();
  });

  it('ranks all 30 unique itineraries by their existing score without changing the answers', () => {
    const preferences = makePrefs({
      interests: ['nature', 'farm'],
      budgetPerPerson: 1,
      usePassportHistoryConsent: false,
      priorVisitedDestinationIds: ['D01'],
    });
    const answers = structuredClone(preferences);
    Object.freeze(preferences.interests);
    Object.freeze(preferences.priorVisitedDestinationIds);
    Object.freeze(preferences);
    const options = { passportVisitedIds: ['D03'] };
    const result = recommendJourneys(preferences, options);
    const ranked = result.fallback?.ranked ?? [];
    const scores = ranked.map(({ template }) =>
      scoreTemplate(template, preferences, estimateJourneyCost(template, preferences), options).total,
    );

    expect(result.recommendations).toEqual([]);
    expect(result.fallback?.hasRelativeMatches).toBe(false);
    expect(ranked).toHaveLength(30);
    expect(new Set(ranked.map(({ template }) => template.id))).toEqual(
      new Set(ITINERARY_TEMPLATES.map(({ id }) => id)),
    );
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(result.fallback).toEqual(recommendJourneys(preferences).fallback);
    expect(result.fallback).toEqual(recommendJourneys(preferences, {
      ...options,
      templates: [...ITINERARY_TEMPLATES].reverse(),
    }).fallback);
    expect(preferences).toEqual(answers);
  });

  it('reports the budget overage and duration difference while keeping both outside strict results', () => {
    const bv05 = ITINERARY_BY_ID.BV05;
    const preferences = makePrefs({ companion: 'family', budgetPerPerson: 500000 });
    const overBudget = recommendJourneys(preferences, { templates: [bv05, bv05] });
    expect(overBudget.recommendations).toEqual([]);
    expect(overBudget.fallback?.hasRelativeMatches).toBe(true);
    expect(overBudget.fallback?.ranked).toHaveLength(1);
    expect(overBudget.fallback?.ranked[0].unmetConditions).toEqual([
      'Dự toán theo lựa chọn vượt trần ngân sách 30.000 đ/người.',
    ]);

    const differentDuration = recommendJourneys(
      makePrefs({ companion: 'family', duration: 'half-day', origin: 'bavi-area' }),
      { templates: [bv05] },
    );
    expect(differentDuration.recommendations).toEqual([]);
    expect(differentDuration.fallback?.hasRelativeMatches).toBe(true);
    expect(differentDuration.fallback?.ranked[0].unmetConditions[0]).toMatch(/1 ngày.*Nửa ngày/i);
  });

  it('keeps unmet mandatory, accessibility and return-time conditions outside relative matches', () => {
    const template = { ...ITINERARY_BY_ID.BV05, involvesStairs: true };
    const preferences = makePrefs({
      companion: 'family',
      budgetPerPerson: 500000,
      specialRequirements: ['limited-stairs'],
      returnByTime: '10:00',
    });
    const result = recommendJourneys(preferences, {
      templates: [template],
      mandatory: { destinationIds: ['D99'] },
    });
    const entry = result.fallback?.ranked[0];
    expect(result.recommendations).toEqual([]);
    expect(entry?.isRelativeMatch).toBe(false);
    expect(entry?.unmetConditions).toEqual(expect.arrayContaining([
      expect.stringContaining('bậc đá'),
      expect.stringContaining('giờ cần về'),
      expect.stringContaining('D99'),
    ]));
  });
});
