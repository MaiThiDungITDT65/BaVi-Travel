import type { AssetPath, IsoDateTimeString, LocalDateKey, XuAmount } from './common';
import type { MissionId } from './mission';
import type { StampId } from './passport';

export type RewardSource =
  | 'profile-init'
  | 'check-in'
  | 'memory-photo'
  | 'feedback'
  | 'passport-milestone'
  | 'game'
  | 'lucky-tree'
  | 'lucky-tree-nv20'
  | 'voucher-redeem';

export interface RewardTransaction {
  id: string;
  reason: string;
  /** Positive for credits, negative for redemptions; total balance must never go below 0. */
  amount: XuAmount;
  createdAt: IsoDateTimeString | string;
  eventKey?: string;
  source?: RewardSource;
}

/** Alias matching Phase 04 domain terminology while keeping RewardTransaction intact. */
export type XuTransaction = RewardTransaction;

export interface RewardEvent {
  eventKey: string;
  source: RewardSource;
  subjectId?: string;
  xuAmount: XuAmount;
  luckyTurnsGranted?: number;
  occurredAt: IsoDateTimeString;
}

export interface RewardLedger {
  transactions: RewardTransaction[];
  claimedEventKeys: string[];
}

/* --------------------------------------------------------------------------
   Hái lộc Ba Vì & NV20 (Phase 03.1 confirmed rules)
   -------------------------------------------------------------------------- */
export type LuckyBlessingId =
  | 'loc-binh-an'
  | 'loc-may-man'
  | 'loc-suc-khoe'
  | 'loc-khoi-dau'
  | 'loc-yeu-thuong'
  | 'loc-nhu-y'
  | 'loc-hanh-phuc'
  | 'loc-tu-do';

export interface LuckyBlessing {
  id: LuckyBlessingId;
  symbolName: string;
  title: string;
  greeting: string;
}

export interface DailyLuckyState {
  /** Local calendar date (`YYYY-MM-DD`). Resets `usedTurns` to 0 on a new day. */
  date: LocalDateKey;
  /** Turns used on `date` (hard cap: 25/day). */
  usedTurns: number;
}

export interface Nv20DailyClaim {
  date: LocalDateKey;
  profileId: string;
  claimKey: string;
  transactionId: string;
  claimedAt: IsoDateTimeString;
}

export interface LuckyPickRecord {
  id: string;
  date: LocalDateKey;
  blessingId: LuckyBlessingId;
  xuAwarded: XuAmount;
  nv20BonusAwarded?: XuAmount;
  pickedAt: IsoDateTimeString;
}

/**
 * Separates task-earned `availableTurns` from daily `dailyState` (`usedTurns`),
 * preserving Xu balance and ledger across day rollovers without inventing turn expiry.
 */
export interface LuckyTreeState {
  availableTurns: number;
  dailyState: DailyLuckyState;
  nv20Claims: Nv20DailyClaim[];
  history: LuckyPickRecord[];
  grantedMissionTurnIds: Array<MissionId | string>;
}

/* --------------------------------------------------------------------------
   Vouchers & Redemption (V01–V20)
   -------------------------------------------------------------------------- */
export type VoucherId =
  | 'V01'
  | 'V02'
  | 'V03'
  | 'V04'
  | 'V05'
  | 'V06'
  | 'V07'
  | 'V08'
  | 'V09'
  | 'V10'
  | 'V11'
  | 'V12'
  | 'V13'
  | 'V14'
  | 'V15'
  | 'V16'
  | 'V17'
  | 'V18'
  | 'V19'
  | 'V20';

export type VoucherCategory = 'food' | 'attraction' | 'stay' | 'specialty' | 'souvenir';

export type VoucherStatus = 'active' | 'used' | 'expired' | 'coming-soon';

export interface Voucher {
  id: VoucherId | string;
  title: string;
  cost: XuAmount;
  code?: string;
  expiresAt?: IsoDateTimeString | string;
  category?: VoucherCategory;
  discountLabel?: string;
  conditionText?: string;
  requiredStamps?: number;
  requiredStampIds?: StampId[];
  remainingStock?: number;
  availabilityStatus?: 'available' | 'coming-soon';
  comingSoonNote?: string;
  validityDays?: number;
  image_url?: AssetPath;
  partnerNote?: string;
}

export interface UserVoucher {
  id: string;
  voucherId: VoucherId | string;
  title: string;
  discountLabel?: string;
  /** Demo-only voucher code (e.g. `DEMO-BV-CHETRA-001`). */
  code: string;
  costXu: XuAmount;
  status: Exclude<VoucherStatus, 'coming-soon'>;
  redeemedAt: IsoDateTimeString;
  expiresAt: IsoDateTimeString;
  usedAt?: IsoDateTimeString;
  conditionText?: string;
  partnerNote?: string;
}

export interface VoucherRedemption {
  voucherId: VoucherId | string;
  userVoucherId: string;
  transactionId: string;
  xuSpent: XuAmount;
  redeemedAt: IsoDateTimeString;
}

/**
 * Single persisted snapshot for coupled reward, Hái lộc, NV20, and voucher mutations
 * stored under `STORAGE_KEYS.rewards` (`bavi:v1:rewards`).
 */
export interface CanonicalRewardSnapshot {
  ledger: RewardLedger;
  luckyTree: LuckyTreeState;
  userVouchers: UserVoucher[];
  voucherStockById: Record<string, number>;
}
