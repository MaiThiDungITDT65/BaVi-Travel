import type { IsoDateString, Minutes, VndAmount } from './common';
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

export type ItineraryTemplateId = `BV${string}`;

export interface ItineraryTemplate {
  id: ItineraryTemplateId;
  title: string;
  tagline: string;
  summary: string;
  duration: TripDurationSpec;
  sampleGroupSize: number;
  samplePerPersonCost: VndAmount;
  suitableCompanions: CompanionType[];
  interests: TravelInterest[];
  styles: TravelStyle[];
  defaultTransport: TransportMode;
  defaultOrigin: OriginLocation;
  defaultAccommodation?: AccommodationPreference;
  destinationIds: Array<DestinationId | string>;
  days: ItineraryDay[];
  notes: string[];
  weatherFallback: string;
  requiresConfirmation?: string[];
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
