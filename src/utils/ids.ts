import { DESTINATION_BY_ID, STAMP_IDS } from '../constants/destinations';
import { CONFIRMED_GAME_IDS, VOUCHER_IDS } from '../constants/rewards';
import type { DestinationId, GameId, LocalDateKey, StampId, VoucherId } from '../types';

const DESTINATION_ID_SET = new Set<string>(Object.keys(DESTINATION_BY_ID));
const STAMP_ID_SET = new Set<string>(STAMP_IDS);
const GAME_ID_SET = new Set<string>(CONFIRMED_GAME_IDS);
const VOUCHER_ID_SET = new Set<string>(VOUCHER_IDS);

export function isDestinationId(value: unknown): value is DestinationId {
  return typeof value === 'string' && DESTINATION_ID_SET.has(value);
}

export function isStampId(value: unknown): value is StampId {
  return typeof value === 'string' && STAMP_ID_SET.has(value);
}

export function isGameId(value: unknown): value is GameId {
  return typeof value === 'string' && GAME_ID_SET.has(value);
}

export function isVoucherId(value: unknown): value is VoucherId {
  return typeof value === 'string' && VOUCHER_ID_SET.has(value);
}

export function getParentDestinationId(id: DestinationId): DestinationId | undefined {
  return DESTINATION_BY_ID[id]?.parentId;
}

/**
 * Deduplicates shared parent entrance-gate tickets only (e.g., D02/D03/D04 inside
 * D01 Vườn quốc gia Ba Vì) so entrance fees are not double-counted.
 * Callers calculating separate child-specific service fees (if verified data defines any)
 * must still keep the original stop list for those separate child fees.
 */
export function resolveEffectiveFeeDestinationIds(ids: readonly DestinationId[]): DestinationId[] {
  const result: DestinationId[] = [];
  const seen = new Set<DestinationId>();
  for (const id of ids) {
    const rootId = getParentDestinationId(id) ?? id;
    if (!seen.has(rootId)) {
      seen.add(rootId);
      result.push(rootId);
    }
  }
  return result;
}

/** Builds a deterministic one-time reward claim key (`campaign:event:subject`). */
export function buildEventClaimKey(campaign: string, event: string, subject: string): string {
  return `${campaign}:${event}:${subject}`;
}

/** Builds the daily-scoped NV20 claim key so NV20 awards at most once per profile per day. */
export function buildNv20ClaimKey(profileId: string, localDate: LocalDateKey): string {
  return buildEventClaimKey('bavi-v1', `nv20:${localDate}`, profileId);
}
