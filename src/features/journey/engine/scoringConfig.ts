import { JOURNEY_SCORE_WEIGHTS } from '../../../constants';
import type { JourneyScoreBreakdown, TravelStyle } from '../../../types';

/**
 * Notice required by Phase 07.2: sub-scoring rules inside each of the 8 criteria
 * are provisional technical defaults until formally approved by the client.
 */
export const PROVISIONAL_SUBSCORING_NOTICE =
  'Cách chia điểm con trong từng tiêu chí của thang 100 điểm là mặc định kỹ thuật tạm thời, chưa được khách hàng phê duyệt chính thức. Không hiển thị phần trăm độ khớp trên giao diện người dùng.';

export interface JourneySubScoringConfig {
  /** Single source of truth: sourced directly from `JOURNEY_SCORE_WEIGHTS` (sum = 100). */
  readonly weights: Readonly<JourneyScoreBreakdown>;
  readonly interests: {
    /** Points awarded when user picks `"suggest"` and template belongs to `JOURNEY_SUGGEST_DEFAULTS`. */
    readonly suggestReferenceRatio: number;
    /** Neutral points awarded when user picks `"suggest"` and template is outside reference list. */
    readonly suggestOtherRatio: number;
  };
  readonly budget: {
    /** Neutral ratio when user leaves budget unspecified (avoids fake 20/20). */
    readonly unspecifiedRatio: number;
    /** Neutral ratio when total cost is incomplete due to unquoted items. */
    readonly incompleteTotalRatio: number;
    /** Ratio when cost is strictly within cap and <= comfortableThresholdRatio * cap. */
    readonly comfortableRatio: number;
    readonly comfortableThresholdRatio: number;
    /** Ratio when cost is within cap (85%..100% of cap). */
    readonly nearCapRatio: number;
  };
  readonly style: {
    readonly exactMatchRatio: number;
    readonly suggestRatio: number;
    readonly adjacentMatchRatio: number;
    readonly mismatchRatio: number;
    readonly adjacentPairs: Readonly<Record<string, readonly TravelStyle[]>>;
  };
  readonly route: {
    readonly originMatchPoints: number;
    readonly transportMatchPoints: number;
    readonly segmentCompactPoints: number;
    readonly segmentModeratePoints: number;
    readonly compactMaxSegments: number;
    readonly moderateMaxSegments: number;
  };
  readonly accommodation: {
    readonly dayTripRatio: number;
    readonly matchOrNeutralRatio: number;
    readonly mismatchRatio: number;
  };
  readonly season: {
    /** Confirmed peak season months (1–12) for wild sunflower templates (`BV20`: Oct–Nov). */
    readonly wildSunflowerPeakMonths: readonly number[];
    readonly inSeasonOrNonSeasonalRatio: number;
    readonly unspecifiedDateRatio: number;
    readonly outOfSeasonRatio: number;
  };
  readonly newExperiences: {
    /** Never penalize declining Passport consent. */
    readonly noConsentOrNoHistoryRatio: number;
  };
}

/**
 * Isolated deterministic sub-scoring configuration (provisional technical defaults).
 * Weights strictly reference `JOURNEY_SCORE_WEIGHTS` so total max points === 100.
 */
export const DEFAULT_JOURNEY_SUBSCORING_CONFIG: JourneySubScoringConfig = {
  weights: JOURNEY_SCORE_WEIGHTS,
  interests: {
    suggestReferenceRatio: 1,
    suggestOtherRatio: 0.6,
  },
  budget: {
    unspecifiedRatio: 0.7,
    incompleteTotalRatio: 0.6,
    comfortableRatio: 1,
    comfortableThresholdRatio: 0.85,
    nearCapRatio: 0.8,
  },
  style: {
    exactMatchRatio: 1,
    suggestRatio: 0.8,
    adjacentMatchRatio: 0.6,
    mismatchRatio: 0.2,
    adjacentPairs: {
      balanced: ['relaxed', 'active'],
      relaxed: ['balanced'],
      active: ['balanced'],
      'deep-dive': ['balanced', 'relaxed'],
    },
  },
  route: {
    originMatchPoints: 4,
    transportMatchPoints: 4,
    segmentCompactPoints: 2,
    segmentModeratePoints: 1,
    compactMaxSegments: 2,
    moderateMaxSegments: 5,
  },
  accommodation: {
    dayTripRatio: 1,
    matchOrNeutralRatio: 1,
    mismatchRatio: 0.2,
  },
  season: {
    wildSunflowerPeakMonths: [10, 11],
    inSeasonOrNonSeasonalRatio: 1,
    unspecifiedDateRatio: 0.6,
    outOfSeasonRatio: 0.2,
  },
  newExperiences: {
    noConsentOrNoHistoryRatio: 1,
  },
};
