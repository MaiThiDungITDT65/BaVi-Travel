/** ISO 8601 calendar date (`YYYY-MM-DD`). */
export type IsoDateString = string;

/** ISO 8601 timestamp (`YYYY-MM-DDTHH:mm:ss.sssZ`). */
export type IsoDateTimeString = string;

/** Local calendar date key (`YYYY-MM-DD`) used for daily counters such as Hái lộc & NV20. */
export type LocalDateKey = string;

/** Monetary amount in Vietnamese Dong (integer, >= 0 unless ledger debit). */
export type VndAmount = number;

/** Reward points in Xu xanh (integer). */
export type XuAmount = number;

/** Duration measured in integer minutes. */
export type Minutes = number;

/** Relative asset path under `public/` resolved through `asset()`. */
export type AssetPath = string;

export type VerificationStatus = 'verified' | 'pending' | 'estimated';

export interface DataProvenance {
  sourceUrl?: string;
  lastUpdated?: IsoDateString;
  status?: VerificationStatus;
  note?: string;
}
