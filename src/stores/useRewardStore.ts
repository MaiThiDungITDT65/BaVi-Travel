import { create } from 'zustand';
import {
  LUCKY_BLESSINGS,
  LUCKY_TREE_RULES,
  PASSPORT_MILESTONES,
  VOUCHER_DEFAULT_VALIDITY_DAYS,
} from '../constants';
import { buildDemoVoucherCode, VOUCHER_BY_ID } from '../data/vouchersData';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeAtomicSnapshot,
} from '../services/storage';
import type {
  CanonicalRewardSnapshot,
  GameId,
  LocalDateKey,
  LuckyBlessing,
  LuckyBlessingId,
  LuckyPickRecord,
  LuckyTreeState,
  Nv20DailyClaim,
  RewardSource,
  RewardTransaction,
  UserVoucher,
  VoucherId,
  XuAmount,
} from '../types';
import { buildEventClaimKey, buildNv20ClaimKey, isVoucherId, toLocalDateKey } from '../utils';

const LOCAL_DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function createUniqueId(prefix: string): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultRewardSnapshot(
  today: LocalDateKey = toLocalDateKey(),
): CanonicalRewardSnapshot {
  return {
    ledger: {
      transactions: [],
      claimedEventKeys: [],
    },
    luckyTree: {
      availableTurns: 0,
      dailyState: {
        date: today,
        usedTurns: 0,
      },
      nv20Claims: [],
      history: [],
      grantedMissionTurnIds: [],
    },
    userVouchers: [],
    voucherStockById: {},
  };
}

export function deriveBalanceFromTransactions(
  transactions: readonly RewardTransaction[],
): XuAmount {
  let total = 0;
  for (const tx of transactions) {
    if (typeof tx.amount === 'number' && Number.isFinite(tx.amount)) {
      total += Math.trunc(tx.amount);
    }
  }
  return Math.trunc(total);
}

export function deriveTotalEarned(transactions: readonly RewardTransaction[]): XuAmount {
  let total = 0;
  for (const tx of transactions) {
    if (typeof tx.amount === 'number' && Number.isFinite(tx.amount) && tx.amount > 0) {
      total += Math.trunc(tx.amount);
    }
  }
  return total;
}

export function deriveTotalSpent(transactions: readonly RewardTransaction[]): XuAmount {
  let total = 0;
  for (const tx of transactions) {
    if (typeof tx.amount === 'number' && Number.isFinite(tx.amount) && tx.amount < 0) {
      total += Math.abs(Math.trunc(tx.amount));
    }
  }
  return total;
}

export function countActiveVouchers(
  vouchers: readonly UserVoucher[],
  nowIso: string = new Date().toISOString(),
): number {
  const nowMs = Date.parse(nowIso);
  let count = 0;
  for (const voucher of vouchers) {
    if (voucher.status !== 'active') continue;
    const expiresMs = Date.parse(voucher.expiresAt);
    if (!Number.isNaN(expiresMs) && !Number.isNaN(nowMs) && expiresMs > nowMs) {
      count += 1;
    }
  }
  return count;
}

export function getEffectiveDailyUsedTurns(
  luckyTree: LuckyTreeState,
  today: LocalDateKey = toLocalDateKey(),
): number {
  return luckyTree.dailyState.date === today ? luckyTree.dailyState.usedTurns : 0;
}

export function hasClaimedNv20Today(
  snapshot: CanonicalRewardSnapshot,
  profileId: string,
  today: LocalDateKey = toLocalDateKey(),
): boolean {
  const nv20Key = buildNv20ClaimKey(profileId, today);
  return (
    snapshot.ledger.claimedEventKeys.includes(nv20Key) ||
    snapshot.luckyTree.nv20Claims.some((claim) => claim.claimKey === nv20Key)
  );
}

export function getEffectiveVoucherStock(
  snapshot: CanonicalRewardSnapshot,
  voucherId: VoucherId,
): number {
  if (typeof snapshot.voucherStockById[voucherId] === 'number') {
    return snapshot.voucherStockById[voucherId];
  }
  return VOUCHER_BY_ID[voucherId]?.remainingStock ?? 0;
}

export function getEffectiveVoucherStatus(
  voucher: UserVoucher,
  nowIso: string = new Date().toISOString(),
): UserVoucher['status'] {
  if (voucher.status === 'used') return 'used';
  if (voucher.status === 'expired') return 'expired';
  const expiresMs = Date.parse(voucher.expiresAt);
  const nowMs = Date.parse(nowIso);
  if (!Number.isNaN(expiresMs) && !Number.isNaN(nowMs) && nowMs >= expiresMs) {
    return 'expired';
  }
  return 'active';
}

function isValidTransaction(value: unknown): value is RewardTransaction {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.reason === 'string' &&
    typeof value.amount === 'number' &&
    Number.isInteger(value.amount) &&
    Number.isFinite(value.amount) &&
    typeof value.createdAt === 'string'
  );
}

function isValidUserVoucher(value: unknown): value is UserVoucher {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.voucherId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.code === 'string' &&
    isNonNegativeInt(value.costXu) &&
    (value.status === 'active' || value.status === 'used' || value.status === 'expired') &&
    typeof value.redeemedAt === 'string' &&
    typeof value.expiresAt === 'string'
  );
}

export function isCanonicalRewardSnapshot(value: unknown): value is CanonicalRewardSnapshot {
  if (!isPlainObject(value)) return false;

  const { ledger, luckyTree, userVouchers, voucherStockById } = value;
  if (!isPlainObject(ledger) || !isPlainObject(luckyTree)) return false;

  if (
    !Array.isArray(ledger.transactions) ||
    !ledger.transactions.every(isValidTransaction) ||
    !Array.isArray(ledger.claimedEventKeys) ||
    !ledger.claimedEventKeys.every((k) => typeof k === 'string')
  ) {
    return false;
  }

  // Enforce non-negative Xu invariant across the canonical ledger
  if (deriveBalanceFromTransactions(ledger.transactions) < 0) {
    return false;
  }

  if (
    !isNonNegativeInt(luckyTree.availableTurns) ||
    !isPlainObject(luckyTree.dailyState) ||
    typeof luckyTree.dailyState.date !== 'string' ||
    !LOCAL_DATE_KEY_RE.test(luckyTree.dailyState.date) ||
    !isNonNegativeInt(luckyTree.dailyState.usedTurns) ||
    luckyTree.dailyState.usedTurns > LUCKY_TREE_RULES.MAX_DAILY_PICKS ||
    !Array.isArray(luckyTree.nv20Claims) ||
    !Array.isArray(luckyTree.history) ||
    !Array.isArray(luckyTree.grantedMissionTurnIds) ||
    !luckyTree.grantedMissionTurnIds.every((id) => typeof id === 'string')
  ) {
    return false;
  }

  if (!Array.isArray(userVouchers) || !userVouchers.every(isValidUserVoucher)) {
    return false;
  }

  if (!isPlainObject(voucherStockById)) return false;
  for (const stock of Object.values(voucherStockById)) {
    if (!isNonNegativeInt(stock)) return false;
  }

  return true;
}

export interface RewardCommitResult {
  ok: boolean;
  duplicate?: boolean;
  deltaXu?: XuAmount;
  luckyTurnsGranted?: number;
  error?: StorageErrorCode | 'invalid-input' | 'insufficient-balance';
}

export interface CreditRewardInput {
  eventKey?: string;
  reason: string;
  amount: XuAmount;
  source: RewardSource;
  luckyTurnsGranted?: number;
  grantedMissionTurnId?: string;
}

export interface CreditGameDeltaInput {
  gameId: GameId;
  newBestReward: XuAmount;
  oldBestReward: XuAmount;
  reason: string;
  grantFirstCompletionTurn?: boolean;
}

export interface DebitXuInput {
  reason: string;
  amount: XuAmount;
  source: RewardSource;
  eventKey?: string;
}

export interface PickLuckyBlessingInput {
  profileId: string;
  blessingId?: LuckyBlessingId;
  now?: Date;
}

export interface LuckyPickActionResult {
  ok: boolean;
  blessing?: LuckyBlessing;
  xuAwarded?: XuAmount;
  nv20BonusAwarded?: XuAmount;
  dailyUsedTurns?: number;
  remainingTurns?: number;
  error?: StorageErrorCode | 'invalid-input' | 'no-turns' | 'daily-limit-reached';
}

export interface RedeemVoucherInput {
  profileId: string;
  voucherId: VoucherId;
  stampCount: number;
  now?: Date;
}

export interface RedeemVoucherResult {
  ok: boolean;
  userVoucher?: UserVoucher;
  missingXu?: XuAmount;
  requiredStamps?: number;
  error?:
    | StorageErrorCode
    | 'invalid-input'
    | 'coming-soon'
    | 'already-redeemed'
    | 'insufficient-stamps'
    | 'out-of-stock'
    | 'insufficient-balance';
}

export interface MarkVoucherUsedResult {
  ok: boolean;
  userVoucher?: UserVoucher;
  error?: StorageErrorCode | 'not-found' | 'already-used' | 'expired';
}

export interface RewardStoreState {
  snapshot: CanonicalRewardSnapshot;
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  commitSnapshot: (next: CanonicalRewardSnapshot) => RewardCommitResult;
  claimProfileInitBonus: (profileId: string) => RewardCommitResult;
  creditReward: (input: CreditRewardInput) => RewardCommitResult;
  creditGameDelta: (input: CreditGameDeltaInput) => RewardCommitResult;
  debitXu: (input: DebitXuInput) => RewardCommitResult;
  pickLuckyBlessing: (input: PickLuckyBlessingInput) => LuckyPickActionResult;
  redeemVoucher: (input: RedeemVoucherInput) => RedeemVoucherResult;
  markVoucherUsed: (input: { userVoucherId: string; now?: Date }) => MarkVoucherUsedResult;
  syncExpiredVouchers: (now?: Date) => void;
  clearStorageError: () => void;
  resetRewardsForDemo: () => void;
}

export const useRewardStore = create<RewardStoreState>((set, get) => ({
  snapshot: createDefaultRewardSnapshot(),
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const res = readStorageSafe(STORAGE_KEYS.rewards, {
      fallback: createDefaultRewardSnapshot(),
      validate: isCanonicalRewardSnapshot,
    });
    set({
      snapshot: res.value,
      hydrated: true,
      lastStorageError: res.ok ? null : (res.error ?? 'unavailable'),
    });
  },

  commitSnapshot: (next) => {
    const result = writeAtomicSnapshot(
      STORAGE_KEYS.rewards,
      next,
      isCanonicalRewardSnapshot,
    );
    if (!result.ok) {
      set({ lastStorageError: result.error ?? 'write-failed' });
      return { ok: false, error: result.error ?? 'write-failed' };
    }
    set({ snapshot: next, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  claimProfileInitBonus: (profileId) => {
    const trimmedId = profileId.trim();
    if (!trimmedId) {
      return { ok: false, error: 'invalid-input' };
    }
    const levelOne = PASSPORT_MILESTONES[0];
    const eventKey = buildEventClaimKey('bavi-v1', 'profile-init', trimmedId);
    return get().creditReward({
      eventKey,
      reason: `Khởi tạo Hộ chiếu Ba Vì — Danh hiệu ${levelOne.title}`,
      amount: levelOne.bonusXu,
      source: 'profile-init',
      luckyTurnsGranted: levelOne.luckyTurnsGranted,
    });
  },

  creditReward: (input) => {
    const amount = Math.floor(input.amount);
    const turns = Math.floor(input.luckyTurnsGranted ?? 0);
    if (!Number.isFinite(input.amount) || amount < 0 || !Number.isFinite(turns) || turns < 0) {
      return { ok: false, error: 'invalid-input' };
    }
    if (amount === 0 && turns === 0 && !input.grantedMissionTurnId) {
      return { ok: true, deltaXu: 0, luckyTurnsGranted: 0 };
    }

    const current = get().snapshot;
    if (input.eventKey && current.ledger.claimedEventKeys.includes(input.eventKey)) {
      return { ok: false, duplicate: true };
    }

    const nowIso = new Date().toISOString();
    const nextTransactions =
      amount > 0
        ? [
            ...current.ledger.transactions,
            {
              id: createUniqueId('tx'),
              reason: input.reason,
              amount,
              createdAt: nowIso,
              eventKey: input.eventKey,
              source: input.source,
            } satisfies RewardTransaction,
          ]
        : current.ledger.transactions;

    const nextClaimedKeys = input.eventKey
      ? [...current.ledger.claimedEventKeys, input.eventKey]
      : current.ledger.claimedEventKeys;

    const nextGrantedMissionTurnIds =
      input.grantedMissionTurnId &&
      !current.luckyTree.grantedMissionTurnIds.includes(input.grantedMissionTurnId)
        ? [...current.luckyTree.grantedMissionTurnIds, input.grantedMissionTurnId]
        : current.luckyTree.grantedMissionTurnIds;

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      ledger: {
        transactions: nextTransactions,
        claimedEventKeys: nextClaimedKeys,
      },
      luckyTree: {
        ...current.luckyTree,
        availableTurns: current.luckyTree.availableTurns + turns,
        grantedMissionTurnIds: nextGrantedMissionTurnIds,
      },
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return commitRes;
    }
    return { ok: true, deltaXu: amount, luckyTurnsGranted: turns };
  },

  creditGameDelta: ({ gameId, newBestReward, oldBestReward, reason, grantFirstCompletionTurn }) => {
    if (!Number.isFinite(newBestReward) || !Number.isFinite(oldBestReward)) {
      return { ok: false, error: 'invalid-input' };
    }
    const delta = Math.max(0, Math.floor(newBestReward) - Math.floor(oldBestReward));
    const current = get().snapshot;
    const firstTurnKey = buildEventClaimKey('bavi-v1', 'game-first-turn', gameId);
    const shouldGrantTurn =
      Boolean(grantFirstCompletionTurn) && !current.ledger.claimedEventKeys.includes(firstTurnKey);
    const turnsToGrant = shouldGrantTurn ? 1 : 0;

    if (delta === 0 && turnsToGrant === 0) {
      return { ok: true, deltaXu: 0, luckyTurnsGranted: 0 };
    }

    const nowIso = new Date().toISOString();
    const nextTransactions =
      delta > 0
        ? [
            ...current.ledger.transactions,
            {
              id: createUniqueId('tx'),
              reason,
              amount: delta,
              createdAt: nowIso,
              source: 'game' as const,
            } satisfies RewardTransaction,
          ]
        : current.ledger.transactions;

    const nextClaimedKeys = shouldGrantTurn
      ? [...current.ledger.claimedEventKeys, firstTurnKey]
      : current.ledger.claimedEventKeys;

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      ledger: {
        transactions: nextTransactions,
        claimedEventKeys: nextClaimedKeys,
      },
      luckyTree: {
        ...current.luckyTree,
        availableTurns: current.luckyTree.availableTurns + turnsToGrant,
      },
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return commitRes;
    }
    return { ok: true, deltaXu: delta, luckyTurnsGranted: turnsToGrant };
  },

  debitXu: (input) => {
    const amount = Math.floor(input.amount);
    if (!Number.isFinite(input.amount) || amount <= 0) {
      return { ok: false, error: 'invalid-input' };
    }

    const current = get().snapshot;
    if (input.eventKey && current.ledger.claimedEventKeys.includes(input.eventKey)) {
      return { ok: false, duplicate: true };
    }

    const currentBalance = deriveBalanceFromTransactions(current.ledger.transactions);
    if (currentBalance - amount < 0) {
      return { ok: false, error: 'insufficient-balance' };
    }

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      ledger: {
        transactions: [
          ...current.ledger.transactions,
          {
            id: createUniqueId('tx'),
            reason: input.reason,
            amount: -amount,
            createdAt: new Date().toISOString(),
            eventKey: input.eventKey,
            source: input.source,
          } satisfies RewardTransaction,
        ],
        claimedEventKeys: input.eventKey
          ? [...current.ledger.claimedEventKeys, input.eventKey]
          : current.ledger.claimedEventKeys,
      },
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return commitRes;
    }
    return { ok: true, deltaXu: -amount };
  },

  pickLuckyBlessing: ({ profileId, blessingId, now }) => {
    const trimmedProfileId = profileId.trim();
    if (!trimmedProfileId) {
      return { ok: false, error: 'invalid-input' };
    }

    const nowDate = now ?? new Date();
    const today = toLocalDateKey(nowDate);
    const nowIso = nowDate.toISOString();
    const current = get().snapshot;

    if (current.luckyTree.availableTurns <= 0) {
      return { ok: false, error: 'no-turns' };
    }

    const effectiveUsed = getEffectiveDailyUsedTurns(current.luckyTree, today);
    if (effectiveUsed >= LUCKY_TREE_RULES.MAX_DAILY_PICKS) {
      return { ok: false, error: 'daily-limit-reached' };
    }

    const blessing =
      (blessingId ? LUCKY_BLESSINGS.find((b) => b.id === blessingId) : undefined) ??
      LUCKY_BLESSINGS[Math.floor(Math.random() * LUCKY_BLESSINGS.length)];

    const nextUsedTurns = effectiveUsed + 1;
    const pickXu = LUCKY_TREE_RULES.XU_PER_PICK;
    const nextTransactions: RewardTransaction[] = [
      ...current.ledger.transactions,
      {
        id: createUniqueId('tx'),
        reason: `Hái lộc Ba Vì: ${blessing.title}`,
        amount: pickXu,
        createdAt: nowIso,
        source: 'lucky-tree',
      },
    ];
    const nextClaimedKeys = [...current.ledger.claimedEventKeys];
    const nextNv20Claims: Nv20DailyClaim[] = [...current.luckyTree.nv20Claims];
    let nv20BonusAwarded: XuAmount = 0;

    if (
      nextUsedTurns >= LUCKY_TREE_RULES.NV20_TARGET_DAILY_PICKS &&
      !hasClaimedNv20Today(current, trimmedProfileId, today)
    ) {
      const nv20Key = buildNv20ClaimKey(trimmedProfileId, today);
      const nv20TxId = createUniqueId('tx');
      nv20BonusAwarded = LUCKY_TREE_RULES.NV20_BONUS_XU;
      nextClaimedKeys.push(nv20Key);
      nextTransactions.push({
        id: nv20TxId,
        reason: `Thưởng mốc NV20: Hái đủ 20 lượt trong ngày (${today})`,
        amount: nv20BonusAwarded,
        createdAt: nowIso,
        eventKey: nv20Key,
        source: 'lucky-tree-nv20',
      });
      nextNv20Claims.push({
        date: today,
        profileId: trimmedProfileId,
        claimKey: nv20Key,
        transactionId: nv20TxId,
        claimedAt: nowIso,
      });
    }

    const pickRecord: LuckyPickRecord = {
      id: createUniqueId('pick'),
      date: today,
      blessingId: blessing.id,
      xuAwarded: pickXu,
      nv20BonusAwarded: nv20BonusAwarded > 0 ? nv20BonusAwarded : undefined,
      pickedAt: nowIso,
    };

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      ledger: {
        transactions: nextTransactions,
        claimedEventKeys: nextClaimedKeys,
      },
      luckyTree: {
        ...current.luckyTree,
        availableTurns: current.luckyTree.availableTurns - 1,
        dailyState: {
          date: today,
          usedTurns: nextUsedTurns,
        },
        nv20Claims: nextNv20Claims,
        history: [...current.luckyTree.history, pickRecord],
      },
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return {
        ok: false,
        error: commitRes.error as StorageErrorCode,
      };
    }

    return {
      ok: true,
      blessing,
      xuAwarded: pickXu,
      nv20BonusAwarded,
      dailyUsedTurns: nextUsedTurns,
      remainingTurns: nextSnapshot.luckyTree.availableTurns,
    };
  },

  redeemVoucher: ({ profileId, voucherId, stampCount, now }) => {
    const trimmedProfileId = profileId.trim();
    if (!trimmedProfileId || !isVoucherId(voucherId)) {
      return { ok: false, error: 'invalid-input' };
    }

    const voucher = VOUCHER_BY_ID[voucherId];
    if (!voucher) {
      return { ok: false, error: 'invalid-input' };
    }
    if (voucher.availabilityStatus === 'coming-soon') {
      return { ok: false, error: 'coming-soon' };
    }

    const current = get().snapshot;
    const eventKey = buildEventClaimKey(
      'bavi-v1',
      'voucher-redeem',
      `${trimmedProfileId}:${voucherId}`,
    );
    if (
      current.ledger.claimedEventKeys.includes(eventKey) ||
      current.userVouchers.some((v) => v.voucherId === voucherId)
    ) {
      return { ok: false, error: 'already-redeemed' };
    }

    const requiredStamps = voucher.requiredStamps ?? 0;
    if (stampCount < requiredStamps) {
      return { ok: false, error: 'insufficient-stamps', requiredStamps };
    }

    const currentStock = getEffectiveVoucherStock(current, voucherId);
    if (currentStock <= 0) {
      return { ok: false, error: 'out-of-stock' };
    }

    const currentBalance = deriveBalanceFromTransactions(current.ledger.transactions);
    if (currentBalance < voucher.cost) {
      return {
        ok: false,
        error: 'insufficient-balance',
        missingXu: voucher.cost - currentBalance,
      };
    }

    const nowDate = now ?? new Date();
    const nowIso = nowDate.toISOString();
    const validityDays = voucher.validityDays ?? VOUCHER_DEFAULT_VALIDITY_DAYS;
    const expiresAt = new Date(nowDate.getTime() + validityDays * 86_400_000).toISOString();
    const code = buildDemoVoucherCode(voucherId, current.userVouchers.length + 1);

    const newUserVoucher: UserVoucher = {
      id: createUniqueId('uv'),
      voucherId,
      title: voucher.title,
      discountLabel: voucher.discountLabel,
      code,
      costXu: voucher.cost,
      status: 'active',
      redeemedAt: nowIso,
      expiresAt,
      conditionText: voucher.conditionText,
      partnerNote: voucher.partnerNote,
    };

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      ledger: {
        transactions: [
          ...current.ledger.transactions,
          {
            id: createUniqueId('tx'),
            reason: `Đổi voucher: ${voucher.title} (${voucherId})`,
            amount: -voucher.cost,
            createdAt: nowIso,
            eventKey,
            source: 'voucher-redeem',
          },
        ],
        claimedEventKeys: [...current.ledger.claimedEventKeys, eventKey],
      },
      userVouchers: [...current.userVouchers, newUserVoucher],
      voucherStockById: {
        ...current.voucherStockById,
        [voucherId]: currentStock - 1,
      },
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return { ok: false, error: commitRes.error as StorageErrorCode };
    }

    return { ok: true, userVoucher: newUserVoucher };
  },

  markVoucherUsed: ({ userVoucherId, now }) => {
    const current = get().snapshot;
    const target = current.userVouchers.find((v) => v.id === userVoucherId);
    if (!target) {
      return { ok: false, error: 'not-found' };
    }

    const nowIso = (now ?? new Date()).toISOString();
    const effectiveStatus = getEffectiveVoucherStatus(target, nowIso);
    if (effectiveStatus === 'used') {
      return { ok: false, error: 'already-used' };
    }
    if (effectiveStatus === 'expired') {
      return { ok: false, error: 'expired' };
    }

    const updatedVoucher: UserVoucher = {
      ...target,
      status: 'used',
      usedAt: nowIso,
    };

    const nextSnapshot: CanonicalRewardSnapshot = {
      ...current,
      userVouchers: current.userVouchers.map((v) =>
        v.id === userVoucherId ? updatedVoucher : v,
      ),
    };

    const commitRes = get().commitSnapshot(nextSnapshot);
    if (!commitRes.ok) {
      return { ok: false, error: commitRes.error as StorageErrorCode };
    }

    return { ok: true, userVoucher: updatedVoucher };
  },

  syncExpiredVouchers: (now) => {
    const current = get().snapshot;
    const nowIso = (now ?? new Date()).toISOString();
    let changed = false;

    const nextVouchers = current.userVouchers.map((v) => {
      if (v.status === 'active' && getEffectiveVoucherStatus(v, nowIso) === 'expired') {
        changed = true;
        return { ...v, status: 'expired' as const };
      }
      return v;
    });

    if (!changed) return;

    get().commitSnapshot({
      ...current,
      userVouchers: nextVouchers,
    });
  },

  clearStorageError: () => set({ lastStorageError: null }),

  resetRewardsForDemo: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.rewards);
      }
    } catch {
      // Ignore unavailable storage during demo reset
    }
    set({
      snapshot: createDefaultRewardSnapshot(),
      hydrated: true,
      lastStorageError: null,
    });
  },
}));
