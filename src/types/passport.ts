import type { AssetPath, IsoDateString, IsoDateTimeString, XuAmount } from './common';
import type { DestinationId } from './destination';

/** Canonical 12 passport stamp IDs P01–P12 from DRAFT WEBSITE.docx. */
export type StampId =
  | 'P01'
  | 'P02'
  | 'P03'
  | 'P04'
  | 'P05'
  | 'P06'
  | 'P07'
  | 'P08'
  | 'P09'
  | 'P10'
  | 'P11'
  | 'P12';

export type PassportLevel = 1 | 2 | 3 | 4 | 5;

export interface UserProfile {
  id: string;
  displayName: string;
  createdAt: IsoDateTimeString | string;
  passportCode?: string;
  avatarUrl?: AssetPath;
  province?: string;
  birthDate?: IsoDateString;
  interests?: string[];
  acceptedTermsAt?: IsoDateTimeString;
}

export interface Stamp {
  id: StampId | string;
  destinationId: DestinationId | string;
  name: string;
  illustrationLabel?: string;
  rewardXu?: XuAmount;
}

export interface TravelMemory {
  id: string;
  stampId: StampId | string;
  destinationId: DestinationId | string;
  photoDataUrl?: string;
  caption?: string;
  createdAt: IsoDateTimeString;
  updatedAt?: IsoDateTimeString;
}

export interface CheckInFeedback {
  rating: 1 | 2 | 3 | 4 | 5;
  highlights: string[];
  suggestion?: string;
  submittedAt: IsoDateTimeString;
}

export interface CheckIn {
  stampId: StampId | string;
  destinationId?: DestinationId | string;
  date: IsoDateTimeString | string;
  method?: 'qr-demo' | 'alt-code-demo';
  photo?: string;
  memory?: string;
  review?: string;
  feedback?: CheckInFeedback;
}

export interface Achievement {
  id: string;
  level: PassportLevel;
  title: string;
  requiredStamps: number;
  bonusXu: XuAmount;
  unlockedAt?: IsoDateTimeString;
}

export interface Passport {
  userId: string;
  checkIns: CheckIn[];
  memories?: TravelMemory[];
  unlockedAchievementIds?: string[];
}
