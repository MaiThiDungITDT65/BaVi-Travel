import type { IsoDateString, Minutes, VerificationStatus, VndAmount } from './common';
import type { DestinationId, TransportMode } from './destination';

export type CompanionType =
  | 'solo'
  | 'couple'
  | 'family'
  | 'friends'
  | 'school'
  | 'corporate';

export type TripDurationPreset =
  | 'half-day'
  | 'one-day'
  | 'two-days'
  | 'three-days'
  | 'four-days'
  | 'custom';

export interface TripDurationSpec {
  preset: TripDurationPreset;
  days: number;
  nights: number;
  halfDaySession?: 'morning' | 'afternoon';
}

export type BudgetTier =
  | 'under-300k'
  | '300k-500k'
  | '500k-1m'
  | '1m-2m'
  | 'over-2m'
  | 'unspecified';

export type BudgetScope = 'per-person' | 'group';

export type TravelInterest =
  | 'nature'
  | 'heritage'
  | 'cuisine'
  | 'photography'
  | 'agriculture-community'
  | 'recreation-education'
  | 'outdoor-picnic'
  | 'resort-wellness'
  | 'suggest';

export type TravelStyle = 'relaxed' | 'balanced' | 'active' | 'deep-dive' | 'suggest';

export type AccommodationPreference =
  | 'hotel'
  | 'homestay'
  | 'resort'
  | 'villa'
  | 'camping'
  | 'already-booked'
  | 'suggest';

export type SpecialRequirement =
  | 'elderly'
  | 'young-children'
  | 'limited-stairs'
  | 'wheelchair-stroller'
  | 'vegetarian'
  | 'eco-friendly';

export type OriginLocation = 'hanoi-center' | 'bavi-area' | 'current-location' | 'other';

export type RevisitPreference = 'first-time' | 'prefer-new' | 'want-revisit';

export interface TravelPreferences {
  companion: CompanionType | string;
  adults: number;
  children: number;
  childAges?: number[];
  duration: TripDurationPreset;
  durationSpec?: TripDurationSpec;
  departureDate?: IsoDateString;
  returnByTime?: string;
  budgetPerPerson?: VndAmount;
  budgetTier?: BudgetTier;
  budgetScope?: BudgetScope;
  interests: Array<TravelInterest | string>;
  transport: TransportMode | string;
  origin: OriginLocation | string;
  originDetail?: string;
  style: TravelStyle | string;
  accommodation?: AccommodationPreference | string;
  accommodationAddress?: string;
  specialRequirements?: SpecialRequirement[];
  revisitPreference?: RevisitPreference;
  priorVisitedDestinationIds?: Array<DestinationId | string>;
  /** Must be true before reading passport check-ins to personalize recommendations. */
  usePassportHistoryConsent?: boolean;
}

export interface TravelCostItem {
  category: 'transport' | 'tickets' | 'food' | 'lodging' | 'experience' | 'contingency' | 'shared';
  label: string;
  perPersonAmount?: VndAmount;
  groupSharedAmount?: VndAmount;
  pendingConfirmation?: boolean;
}

export interface TravelCost {
  currency: 'VND';
  perPersonEstimated: VndAmount;
  groupTotalEstimated: VndAmount;
  groupSize: number;
  items: TravelCostItem[];
  hasPendingItems: boolean;
  estimateDisclaimer: string;
}

export interface TravelSegment {
  fromDestinationId?: DestinationId | string;
  fromLabel: string;
  toDestinationId?: DestinationId | string;
  toLabel: string;
  distanceKm?: number;
  estimatedMinutes?: Minutes;
  transportMode?: TransportMode | string;
  isEstimate: true;
}

export interface ItineraryStop {
  destinationId?: DestinationId | string;
  start: string;
  end: string;
  label: string;
  description?: string;
  estimatedCost?: VndAmount;
  isTicketCoveredByParent?: boolean;
  needsConfirmation?: boolean;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  stops: ItineraryStop[];
}

export type CanonicalItineraryTemplateId =
  | 'BV01'
  | 'BV02'
  | 'BV03'
  | 'BV04'
  | 'BV05'
  | 'BV06'
  | 'BV07'
  | 'BV08'
  | 'BV09'
  | 'BV10'
  | 'BV11'
  | 'BV12'
  | 'BV13'
  | 'BV14'
  | 'BV15'
  | 'BV16'
  | 'BV17'
  | 'BV18'
  | 'BV19'
  | 'BV20'
  | 'BV21'
  | 'BV22'
  | 'BV23'
  | 'BV24'
  | 'BV25'
  | 'BV26'
  | 'BV27'
  | 'BV28'
  | 'BV29'
  | 'BV30';

export type ItineraryTemplateId = CanonicalItineraryTemplateId | `BV${string}`;

export type JourneyQuestionStep = 1 | 2 | 3;

export type JourneyQuestionId =
  | 'duration'
  | 'departure-origin'
  | 'companion'
  | 'budget'
  | 'interests'
  | 'style'
  | 'revisit'
  | 'transport'
  | 'accommodation'
  | 'special-requirements';

export interface JourneyOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface JourneyQuestionDefinition {
  id: JourneyQuestionId;
  step: JourneyQuestionStep;
  stepTitle: string;
  prompt: string;
  helperText?: string;
  required: boolean;
  multiSelect?: boolean;
  maxSelections?: number;
  conditionalOn?: 'overnight';
  options: JourneyOption[];
}

export interface JourneyBudgetRange {
  tier: BudgetTier;
  label: string;
  minPerPerson?: VndAmount;
  maxPerPerson?: VndAmount;
}

export interface JourneyScoringCriterion {
  key: keyof JourneyScoreBreakdown;
  label: string;
  maxPoints: number;
  description: string;
}

export type JourneyExceptionType =
  | 'missing-group-size'
  | 'missing-transport-cost'
  | 'budget-mismatch'
  | 'no-match'
  | 'over-four-days';

export interface JourneyExceptionMessage {
  type: JourneyExceptionType;
  title: string;
  message: string;
  actions: string[];
}

export interface JourneySuggestDefaultRule {
  companion: CompanionType;
  defaultFocus: string;
  referenceTemplateIds: CanonicalItineraryTemplateId[];
}

export interface JourneyWeatherRule {
  activity: string;
  fallbackGuidance: string;
}

export interface JourneyMapWaypoint {
  order: number;
  destinationId?: DestinationId;
  label: string;
  dayNumber: number;
  isParentCoveredTicket?: boolean;
  coordinatesStatus: 'pending' | 'verified';
  latitude?: number;
  longitude?: number;
}

export interface SavedJourney {
  id: string;
  templateId?: ItineraryTemplateId;
  name: string;
  preferences: TravelPreferences;
  itinerary: Itinerary;
  savedAt: string;
  note?: string;
}

export interface JourneySharePayload {
  templateId: ItineraryTemplateId;
  title: string;
  durationLabel: string;
  sampleGroupSize: number;
  samplePerPersonCost: VndAmount;
  routePath: string;
}

export interface JourneyConsultationDraft {
  id: string;
  templateId?: ItineraryTemplateId;
  contactName: string;
  phoneOrEmailDemo: string;
  preferredDate?: IsoDateString;
  groupSize: number;
  note?: string;
  createdAt: string;
  isSimulation: true;
}

export interface ItineraryTemplate {
  id: ItineraryTemplateId;
  slug?: string;
  coverSlotId?: string;
  title: string;
  tagline: string;
  summary: string;
  duration: TripDurationSpec;
  halfDaySession?: 'morning' | 'afternoon';
  budgetTier?: BudgetTier;
  sampleGroupSize: number;
  samplePerPersonCost: VndAmount;
  sampleGroupTotalCost?: VndAmount;
  costItems?: TravelCostItem[];
  costDisclaimer?: string;
  suitableCompanions: CompanionType[];
  interests: TravelInterest[];
  styles: TravelStyle[];
  defaultTransport: TransportMode;
  allowedTransports?: TransportMode[];
  defaultOrigin: OriginLocation;
  defaultAccommodation?: AccommodationPreference;
  destinationIds: Array<DestinationId | string>;
  days: ItineraryDay[];
  mapWaypoints?: JourneyMapWaypoint[];
  segments?: TravelSegment[];
  notes: string[];
  weatherFallback: string;
  requiresConfirmation?: string[];
  involvesStairs?: boolean;
  isSeasonal?: boolean;
  accessibilityNote?: string;
  verificationStatus?: VerificationStatus;
  sourceNote?: string;
}

export interface Itinerary {
  id: string;
  templateId?: ItineraryTemplateId;
  name: string;
  duration: TripDurationPreset;
  durationSpec?: TripDurationSpec;
  stops: ItineraryStop[];
  days?: ItineraryDay[];
  cost?: TravelCost;
  segments?: TravelSegment[];
  notes?: string[];
  weatherFallback?: string;
}

export interface JourneyScoreBreakdown {
  interests: number;      // max 30
  budget: number;         // max 20
  companion: number;      // max 15
  style: number;          // max 10
  route: number;          // max 10
  accommodation: number;  // max 5
  season: number;         // max 5
  newExperiences: number; // max 5
}

export interface JourneyScore {
  total: number; // 0..100
  breakdown: JourneyScoreBreakdown;
  matchReasons: string[];
}

export interface JourneyRecommendation {
  itinerary: Itinerary;
  score: JourneyScore;
  pendingConfirmations: string[];
  adjustmentsApplied: string[];
}
