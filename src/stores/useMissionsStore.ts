import { create } from 'zustand';
import {
  DESTINATION_BY_ID,
  GREEN_TRAVEL_MISSION_REWARD,
  STAMP_REGISTRY,
} from '../constants';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type {
  DestinationId,
  GreenTravelMissionTask,
  Passport,
  StampId,
} from '../types';
import { buildEventClaimKey, isDestinationId, isStampId } from '../utils';
import { useRewardStore } from './useRewardStore';

export interface MissionsPersistedState {
  greenTaskOneCompletedAt?: string;
  greenSetClaimedAt?: string;
  greenBadgeUnlocked: boolean;
}

const STAMP_TO_DESTINATION_ID: Readonly<Record<StampId, DestinationId>> = STAMP_REGISTRY.reduce(
  (acc, stamp) => {
    acc[stamp.id as StampId] = stamp.destinationId as DestinationId;
    return acc;
  },
  {} as Record<StampId, DestinationId>,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function createDefaultMissionsState(): MissionsPersistedState {
  return {
    greenBadgeUnlocked: false,
  };
}

export function isValidMissionsState(value: unknown): value is MissionsPersistedState {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.greenBadgeUnlocked === 'boolean' &&
    (value.greenTaskOneCompletedAt === undefined ||
      typeof value.greenTaskOneCompletedAt === 'string') &&
    (value.greenSetClaimedAt === undefined || typeof value.greenSetClaimedAt === 'string')
  );
}

export function hasNatureStampCheckIn(passport: Passport | null): boolean {
  if (!passport) return false;
  for (const checkIn of passport.checkIns) {
    const destId = isStampId(checkIn.stampId)
      ? STAMP_TO_DESTINATION_ID[checkIn.stampId]
      : isDestinationId(checkIn.destinationId)
        ? checkIn.destinationId
        : undefined;
    if (destId && DESTINATION_BY_ID[destId]?.category === 'nature') {
      return true;
    }
  }
  return false;
}

export function evaluateGreenTravelTasks(
  persisted: MissionsPersistedState,
  passport: Passport | null,
): GreenTravelMissionTask[] {
  const hasNature = hasNatureStampCheckIn(passport);
  const hasFeedback = Boolean(passport?.checkIns.some((c) => Boolean(c.feedback)));

  return [
    {
      id: 'green-1',
      title: 'Nhiệm vụ 1. Người bạn của thiên nhiên',
      description:
        'Hoàn thành hạng mục thứ nhất của Nhiệm vụ du lịch xanh trong hệ thống nhiệm vụ.',
      completed: Boolean(persisted.greenTaskOneCompletedAt),
    },
    {
      id: 'green-2',
      title: 'Nhiệm vụ 2. Khám phá có trách nhiệm',
      description:
        'Nhận ít nhất một dấu mộc tại điểm du lịch thiên nhiên thuộc chương trình (như Vườn quốc gia Ba Vì, Thiên Sơn – Suối Ngà, Khoang Xanh, Hồ Suối Hai, Đồi chè Ba Trại).',
      completed: hasNature,
    },
    {
      id: 'green-3',
      title: 'Nhiệm vụ 3. Lắng nghe và sẻ chia',
      description: 'Gửi một phản hồi hợp lệ về trải nghiệm tại điểm đến đã check-in.',
      completed: hasFeedback,
    },
  ];
}

function rollbackMissionsStorage(
  previousState: MissionsPersistedState,
  hadPersistedData: boolean,
): void {
  try {
    if (!hadPersistedData) {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.missions);
      }
    } else {
      writeStorageSafe(STORAGE_KEYS.missions, previousState);
    }
  } catch {
    // Ignore secondary rollback failure
  }
}

export interface ClaimGreenTravelRewardResult {
  ok: boolean;
  duplicate?: boolean;
  luckyTurnsGranted?: number;
  badgeTitle?: string;
  error?: StorageErrorCode | 'invalid-input' | 'incomplete';
}

export interface MissionsStoreState {
  state: MissionsPersistedState;
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  completeGreenTaskOne: () => { ok: boolean; error?: StorageErrorCode };
  claimGreenTravelReward: (input: {
    profileId: string;
    passport: Passport | null;
  }) => ClaimGreenTravelRewardResult;
  clearStorageError: () => void;
  resetMissionsForDemo: () => void;
}

export const useMissionsStore = create<MissionsStoreState>((set, get) => ({
  state: createDefaultMissionsState(),
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const res = readStorageSafe(STORAGE_KEYS.missions, {
      fallback: createDefaultMissionsState(),
      validate: isValidMissionsState,
    });
    set({
      state: res.value,
      hydrated: true,
      lastStorageError: res.ok ? null : (res.error ?? 'unavailable'),
    });
  },

  completeGreenTaskOne: () => {
    const current = get().state;
    if (current.greenTaskOneCompletedAt) {
      return { ok: true };
    }
    const nextState: MissionsPersistedState = {
      ...current,
      greenTaskOneCompletedAt: new Date().toISOString(),
    };
    const writeRes = writeStorageSafe(STORAGE_KEYS.missions, nextState);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }
    set({ state: nextState, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  claimGreenTravelReward: ({ profileId, passport }) => {
    const trimmedProfileId = profileId.trim();
    if (!trimmedProfileId) {
      return { ok: false, error: 'invalid-input' };
    }

    const previousState = get().state;
    if (previousState.greenSetClaimedAt || previousState.greenBadgeUnlocked) {
      return { ok: false, duplicate: true };
    }

    const tasks = evaluateGreenTravelTasks(previousState, passport);
    if (!tasks.every((t) => t.completed)) {
      return { ok: false, error: 'incomplete' };
    }

    let hadPersistedData = false;
    try {
      hadPersistedData = Boolean(
        typeof globalThis !== 'undefined' &&
          globalThis.localStorage &&
          globalThis.localStorage.getItem(STORAGE_KEYS.missions) !== null,
      );
    } catch {
      hadPersistedData = false;
    }

    const nextState: MissionsPersistedState = {
      ...previousState,
      greenSetClaimedAt: new Date().toISOString(),
      greenBadgeUnlocked: true,
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.missions, nextState);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }

    const rewardRes = useRewardStore.getState().creditReward({
      eventKey: buildEventClaimKey('bavi-v1', 'green-travel-set', trimmedProfileId),
      reason: `Hoàn thành bộ 3 Nhiệm vụ du lịch xanh (Huy hiệu ${GREEN_TRAVEL_MISSION_REWARD.BADGE_TITLE})`,
      amount: 0,
      source: 'lucky-tree',
      luckyTurnsGranted: GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS,
      grantedMissionTurnId: 'GREEN_TRAVEL_SET',
    });

    if (!rewardRes.ok && !rewardRes.duplicate) {
      rollbackMissionsStorage(previousState, hadPersistedData);
      set({ lastStorageError: rewardRes.error as StorageErrorCode });
      return {
        ok: false,
        error: (rewardRes.error as StorageErrorCode) ?? 'write-failed',
      };
    }

    set({ state: nextState, hydrated: true, lastStorageError: null });
    return {
      ok: true,
      luckyTurnsGranted: GREEN_TRAVEL_MISSION_REWARD.LUCKY_TURNS,
      badgeTitle: GREEN_TRAVEL_MISSION_REWARD.BADGE_TITLE,
    };
  },

  clearStorageError: () => set({ lastStorageError: null }),

  resetMissionsForDemo: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.missions);
      }
    } catch {
      // Ignore unavailable storage during demo reset
    }
    set({
      state: createDefaultMissionsState(),
      hydrated: true,
      lastStorageError: null,
    });
  },
}));
