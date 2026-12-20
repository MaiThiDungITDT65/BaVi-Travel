import type { AssetPath, IsoDateString, Minutes, VerificationStatus, VndAmount } from './common';

export type DestinationCategory = 'nature' | 'heritage' | 'experience';

/** Canonical customer location & service-group IDs D01–D20 from Hanh-trinh-Ba-Vi.docx. */
export type DestinationId =
  | 'D01'
  | 'D02'
  | 'D03'
  | 'D04'
  | 'D05'
  | 'D06'
  | 'D07'
  | 'D08'
  | 'D09'
  | 'D10'
  | 'D11'
  | 'D12'
  | 'D13'
  | 'D14'
  | 'D15'
  | 'D16'
  | 'D17'
  | 'D18'
  | 'D19'
  | 'D20';

export type DestinationKind = 'place' | 'sub-place' | 'service-group';

export type TransportMode =
  | 'motorbike'
  | 'car'
  | 'bus-shuttle'
  | 'rental-car'
  | 'tour-bus'
  | 'suggest';

export type TravelDifficulty = 'easy' | 'moderate' | 'challenging';

export interface DestinationAssetRef {
  cover?: AssetPath;
  gallery?: AssetPath[];
  alt?: string;
}

/**
 * Lightweight shared identity record so Explore, Journey, and Passport reference
 * the exact same stable destination IDs without inventing conflicting IDs.
 */
export interface DestinationIdentity {
  id: DestinationId;
  slug: string;
  name: string;
  category: DestinationCategory;
  kind: DestinationKind;
  parentId?: DestinationId;
  stampId?: string;
  qrAvailable: boolean;
  requiresPartnerConfirmation?: boolean;
}

export interface Destination {
  id: DestinationId | string;
  slug: string;
  name: string;
  category: DestinationCategory;
  kind?: DestinationKind;
  description: string;
  image_url?: AssetPath;
  assets?: DestinationAssetRef;
  /** Parent destination ID (e.g. D02/D03/D04 -> D01) to prevent double-counting entrance fees. */
  parent_id?: DestinationId | string;
  address?: string;
  latitude?: number;
  longitude?: number;
  opening_hours?: string;
  last_entry?: string;
  adult_price?: VndAmount;
  child_price?: VndAmount;
  student_price?: VndAmount;
  parking_fee?: VndAmount;
  duration_minutes?: Minutes;
  interests?: string[];
  experiences?: string[];
  facilities?: string[];
  suitable_for?: string[];
  difficulty?: TravelDifficulty | string;
  accessibility?: string;
  season?: string;
  weather_condition?: string;
  rain_fallback?: string;
  reservation_required?: boolean;
  transport_allowed?: Array<TransportMode | string>;
  contact?: string;
  source_url?: string;
  last_updated?: IsoDateString;
  verification_status?: VerificationStatus;
  qr_available?: boolean;
}
