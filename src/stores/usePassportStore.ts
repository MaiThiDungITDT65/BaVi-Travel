import { create } from 'zustand';
import {
  CHECK_IN_REWARDS,
  PASSPORT_MILESTONES,
  STAMP_REGISTRY,
  type PassportMilestoneRule,
} from '../constants';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type {
  CanonicalRewardSnapshot,
  CheckIn,
  CheckInFeedback,
  DestinationId,
  Passport,
  RewardTransaction,
  StampId,
  TravelMemory,
  XuAmount,
} from '../types';
import { buildEventClaimKey, isDestinationId, isStampId } from '../utils';
import { createUniqueId, useRewardStore } from './useRewardStore';

export const MAX_MEMORY_PHOTO_LENGTH = 140_000;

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

export function createEmptyPassport(userId: string): Passport {
  return {
    userId,
    checkIns: [],
    memories: [],
    unlockedAchievementIds: ['milestone-L1'],
  };
}

export function getPassportMilestoneForStampCount(stampCount: number): PassportMilestoneRule {
  let matched = PASSPORT_MILESTONES[0];
  for (const milestone of PASSPORT_MILESTONES) {
    if (stampCount >= milestone.requiredStamps) {
      matched = milestone;
    }
  }
  return matched;
}

export function getPassportProgressPercent(stampCount: number): number {
  const safeCount = Math.max(0, Math.min(CHECK_IN_REWARDS.TOTAL_STAMPS, Math.floor(stampCount)));
  return Math.round((safeCount / CHECK_IN_REWARDS.TOTAL_STAMPS) * 100);
}

export function getVisitedDestinationIds(passport: Passport | null): DestinationId[] {
  if (!passport) return [];
  const seen = new Set<DestinationId>();
  const result: DestinationId[] = [];
  for (const checkIn of passport.checkIns) {
    const mappedId = isStampId(checkIn.stampId)
      ? STAMP_TO_DESTINATION_ID[checkIn.stampId]
      : isDestinationId(checkIn.destinationId)
        ? checkIn.destinationId
        : undefined;
    if (mappedId && !seen.has(mappedId)) {
      seen.add(mappedId);
      result.push(mappedId);
    }
  }
  return result;
}

function isValidFeedback(value: unknown): value is CheckInFeedback {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.rating === 'number' &&
    Number.isInteger(value.rating) &&
    value.rating >= 1 &&
    value.rating <= 5 &&
    Array.isArray(value.highlights) &&
    value.highlights.every((item) => typeof item === 'string') &&
    (value.suggestion === undefined || typeof value.suggestion === 'string') &&
    typeof value.submittedAt === 'string'
  );
}

function isValidCheckIn(value: unknown): value is CheckIn {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.stampId === 'string' &&
    isStampId(value.stampId) &&
    typeof value.date === 'string' &&
    (value.destinationId === undefined || typeof value.destinationId === 'string') &&
    (value.feedback === undefined || isValidFeedback(value.feedback))
  );
}

function isValidTravelMemory(value: unknown): value is TravelMemory {
  if (!isPlainObject(value)) return false;
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    typeof value.stampId !== 'string' ||
    !isStampId(value.stampId) ||
    typeof value.destinationId !== 'string' ||
    typeof value.createdAt !== 'string'
  ) {
    return false;
  }
  if (
    value.photoDataUrl !== undefined &&
    (typeof value.photoDataUrl !== 'string' || value.photoDataUrl.length > MAX_MEMORY_PHOTO_LENGTH)
  ) {
    return false;
  }
  if (value.caption !== undefined && typeof value.caption !== 'string') {
    return false;
  }
  return true;
}

export function isValidPassport(value: unknown): value is Passport {
  if (!isPlainObject(value)) return false;
  if (typeof value.userId !== 'string' || value.userId.trim().length === 0) return false;
  if (!Array.isArray(value.checkIns) || !value.checkIns.every(isValidCheckIn)) return false;
  if (
    value.memories !== undefined &&
    (!Array.isArray(value.memories) || !value.memories.every(isValidTravelMemory))
  ) {
    return false;
  }
  if (
    value.unlockedAchievementIds !== undefined &&
    (!Array.isArray(value.unlockedAchievementIds) ||
      !value.unlockedAchievementIds.every((id) => typeof id === 'string'))
  ) {
    return false;
  }
  return true;
}

function isNullablePassport(value: unknown): value is Passport | null {
  return value === null || isValidPassport(value);
}

function rollbackPassportStorage(previousPassport: Passport | null): void {
  try {
    if (previousPassport === null) {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.passport);
      }
    } else {
      writeStorageSafe(STORAGE_KEYS.passport, previousPassport);
    }
  } catch {
    // Ignore secondary rollback failure
  }
}

export interface CheckInStampInput {
  profileId: string;
  stampId: StampId;
  method?: 'qr-demo' | 'alt-code-demo';
}

export interface CheckInStampResult {
  ok: boolean;
  duplicate?: boolean;
  stampId?: StampId;
  destinationId?: DestinationId;
  checkInXu?: XuAmount;
  milestoneBonusXu?: XuAmount;
  luckyTurnsGranted?: number;
  unlockedMilestones?: PassportMilestoneRule[];
  totalStamps?: number;
  error?: StorageErrorCode | 'invalid-input';
}

export interface SaveMemoryInput {
  profileId: string;
  stampId: StampId;
  photoDataUrl?: string;
  caption?: string;
  memoryId?: string;
}

export interface MemoryMutationResult {
  ok: boolean;
  memory?: TravelMemory;
  bonusXu?: XuAmount;
  error?: StorageErrorCode | 'invalid-input' | 'not-checked-in' | 'photo-too-large' | 'not-found';
}

export interface SubmitFeedbackInput {
  profileId: string;
  stampId: StampId;
  rating: 1 | 2 | 3 | 4 | 5;
  highlights: string[];
  suggestion?: string;
}

export interface SubmitFeedbackResult {
  ok: boolean;
  bonusXu?: XuAmount;
  alreadyRewarded?: boolean;
  error?: StorageErrorCode | 'invalid-input' | 'not-checked-in';
}

export interface PassportStoreState {
  passport: Passport | null;
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  checkInStamp: (input: CheckInStampInput) => CheckInStampResult;
  saveMemory: (input: SaveMemoryInput) => MemoryMutationResult;
  deleteMemory: (memoryId: string) => { ok: boolean; error?: StorageErrorCode | 'not-found' };
  submitFeedback: (input: SubmitFeedbackInput) => SubmitFeedbackResult;
  clearStorageError: () => void;
  resetPassportForDemo: () => void;
}

export const usePassportStore = create<PassportStoreState>((set, get) => ({
  passport: null,
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const res = readStorageSafe(STORAGE_KEYS.passport, {
      fallback: null,
      validate: isNullablePassport,
    });
    set({
      passport: res.value,
      hydrated: true,
      lastStorageError: res.ok ? null : (res.error ?? 'unavailable'),
    });
  },

  checkInStamp: ({ profileId, stampId, method = 'qr-demo' }) => {
    const trimmedProfileId = profileId.trim();
    if (!trimmedProfileId || !isStampId(stampId)) {
      return { ok: false, error: 'invalid-input' };
    }

    const destinationId = STAMP_TO_DESTINATION_ID[stampId];
    const stampMeta = STAMP_REGISTRY.find((s) => s.id === stampId);
    const previousPassport = get().passport;
    const currentPassport = previousPassport ?? createEmptyPassport(trimmedProfileId);

    if (currentPassport.checkIns.some((c) => c.stampId === stampId)) {
      return { ok: false, duplicate: true, stampId, destinationId };
    }

    const nowIso = new Date().toISOString();
    const newCheckIn: CheckIn = {
      stampId,
      destinationId,
      date: nowIso,
      method,
    };
    const nextCheckIns = [...currentPassport.checkIns, newCheckIn];
    const totalStamps = nextCheckIns.length;

    const existingAchievements = new Set(
      currentPassport.unlockedAchievementIds ?? ['milestone-L1'],
    );
    const unlockedMilestones: PassportMilestoneRule[] = [];
    for (const milestone of PASSPORT_MILESTONES) {
      if (milestone.level > 1 && totalStamps >= milestone.requiredStamps) {
        existingAchievements.add(`milestone-L${milestone.level}`);
        unlockedMilestones.push(milestone);
      }
    }

    const nextPassport: Passport = {
      ...currentPassport,
      userId: trimmedProfileId,
      checkIns: nextCheckIns,
      unlockedAchievementIds: Array.from(existingAchievements),
    };

    // Build ONE atomic reward snapshot containing check-in + any newly unlocked milestones
    const rewardState = useRewardStore.getState();
    const prevSnapshot = rewardState.snapshot;
    const nextClaimedKeys = [...prevSnapshot.ledger.claimedEventKeys];
    const nextTransactions: RewardTransaction[] = [...prevSnapshot.ledger.transactions];
    let checkInXu = 0;
    let milestoneBonusXu = 0;
    let luckyTurnsGranted = 0;
    const newlyAwardedMilestones: PassportMilestoneRule[] = [];

    const checkInKey = buildEventClaimKey(
      'bavi-v1',
      'check-in',
      `${trimmedProfileId}:${destinationId}`,
    );
    if (!nextClaimedKeys.includes(checkInKey)) {
      const xu = stampMeta?.rewardXu ?? CHECK_IN_REWARDS.QR_CHECK_IN_XU;
      checkInXu = xu;
      nextClaimedKeys.push(checkInKey);
      nextTransactions.push({
        id: createUniqueId('tx'),
        reason: `Check-in dấu mộc ${stampMeta?.name ?? stampId} (${destinationId})`,
        amount: xu,
        createdAt: nowIso,
        eventKey: checkInKey,
        source: 'check-in',
      });
    }

    for (const milestone of unlockedMilestones) {
      const mKey = buildEventClaimKey(
        'bavi-v1',
        'passport-milestone',
        `${trimmedProfileId}:L${milestone.level}`,
      );
      if (!nextClaimedKeys.includes(mKey)) {
        nextClaimedKeys.push(mKey);
        milestoneBonusXu += milestone.bonusXu;
        luckyTurnsGranted += milestone.luckyTurnsGranted;
        newlyAwardedMilestones.push(milestone);
        nextTransactions.push({
          id: createUniqueId('tx'),
          reason: `Đạt danh hiệu Cấp ${milestone.level}: ${milestone.title} (${milestone.requiredStamps} dấu mộc)`,
          amount: milestone.bonusXu,
          createdAt: nowIso,
          eventKey: mKey,
          source: 'passport-milestone',
        });
      }
    }

    const nextRewardSnapshot: CanonicalRewardSnapshot = {
      ...prevSnapshot,
      ledger: {
        transactions: nextTransactions,
        claimedEventKeys: nextClaimedKeys,
      },
      luckyTree: {
        ...prevSnapshot.luckyTree,
        availableTurns: prevSnapshot.luckyTree.availableTurns + luckyTurnsGranted,
      },
    };

    const passportWrite = writeStorageSafe(STORAGE_KEYS.passport, nextPassport);
    if (!passportWrite.ok) {
      set({ lastStorageError: passportWrite.error ?? 'write-failed' });
      return { ok: false, error: passportWrite.error ?? 'write-failed' };
    }

    const rewardWrite = rewardState.commitSnapshot(nextRewardSnapshot);
    if (!rewardWrite.ok) {
      rollbackPassportStorage(previousPassport);
      set({ lastStorageError: rewardWrite.error as StorageErrorCode });
      return {
        ok: false,
        error: (rewardWrite.error as StorageErrorCode) ?? 'write-failed',
      };
    }

    set({ passport: nextPassport, hydrated: true, lastStorageError: null });
    return {
      ok: true,
      stampId,
      destinationId,
      checkInXu,
      milestoneBonusXu,
      luckyTurnsGranted,
      unlockedMilestones: newlyAwardedMilestones,
      totalStamps,
    };
  },

  saveMemory: ({ profileId, stampId, photoDataUrl, caption, memoryId }) => {
    const trimmedProfileId = profileId.trim();
    const cleanedCaption = caption?.trim() || undefined;
    const cleanedPhoto = photoDataUrl?.trim() || undefined;
    if (!trimmedProfileId || !isStampId(stampId) || (!cleanedPhoto && !cleanedCaption)) {
      return { ok: false, error: 'invalid-input' };
    }
    if (cleanedPhoto && cleanedPhoto.length > MAX_MEMORY_PHOTO_LENGTH) {
      return { ok: false, error: 'photo-too-large' };
    }

    const previousPassport = get().passport;
    if (!previousPassport || !previousPassport.checkIns.some((c) => c.stampId === stampId)) {
      return { ok: false, error: 'not-checked-in' };
    }

    const destinationId = STAMP_TO_DESTINATION_ID[stampId];
    const nowIso = new Date().toISOString();
    const currentMemories = previousPassport.memories ?? [];
    let savedMemory: TravelMemory;
    let nextMemories: TravelMemory[];

    if (memoryId) {
      const existingIdx = currentMemories.findIndex((m) => m.id === memoryId);
      if (existingIdx === -1) {
        return { ok: false, error: 'not-found' };
      }
      savedMemory = {
        ...currentMemories[existingIdx],
        photoDataUrl: cleanedPhoto,
        caption: cleanedCaption,
        updatedAt: nowIso,
      };
      nextMemories = currentMemories.map((m, idx) => (idx === existingIdx ? savedMemory : m));
    } else {
      savedMemory = {
        id: createUniqueId('mem'),
        stampId,
        destinationId,
        photoDataUrl: cleanedPhoto,
        caption: cleanedCaption,
        createdAt: nowIso,
      };
      nextMemories = [...currentMemories, savedMemory];
    }

    const nextPassport: Passport = {
      ...previousPassport,
      memories: nextMemories,
    };

    const passportWrite = writeStorageSafe(STORAGE_KEYS.passport, nextPassport);
    if (!passportWrite.ok) {
      set({ lastStorageError: passportWrite.error ?? 'write-failed' });
      return { ok: false, error: passportWrite.error ?? 'write-failed' };
    }

    let bonusXu = 0;
    if (cleanedPhoto) {
      const stampMeta = STAMP_REGISTRY.find((s) => s.id === stampId);
      const photoKey = buildEventClaimKey(
        'bavi-v1',
        'memory-photo',
        `${trimmedProfileId}:${destinationId}`,
      );
      const rewardRes = useRewardStore.getState().creditReward({
        eventKey: photoKey,
        reason: `Lưu ảnh kỷ niệm đầu tiên tại ${stampMeta?.name ?? stampId} (${destinationId})`,
        amount: CHECK_IN_REWARDS.FIRST_PHOTO_XU,
        source: 'memory-photo',
      });
      if (!rewardRes.ok && !rewardRes.duplicate) {
        rollbackPassportStorage(previousPassport);
        set({ lastStorageError: rewardRes.error as StorageErrorCode });
        return {
          ok: false,
          error: (rewardRes.error as StorageErrorCode) ?? 'write-failed',
        };
      }
      if (rewardRes.ok) {
        bonusXu = rewardRes.deltaXu ?? 0;
      }
    }

    set({ passport: nextPassport, lastStorageError: null });
    return { ok: true, memory: savedMemory, bonusXu };
  },

  deleteMemory: (memoryId) => {
    const previousPassport = get().passport;
    const memories = previousPassport?.memories ?? [];
    if (!previousPassport || !memories.some((m) => m.id === memoryId)) {
      return { ok: false, error: 'not-found' };
    }

    const nextPassport: Passport = {
      ...previousPassport,
      memories: memories.filter((m) => m.id !== memoryId),
    };
    const writeRes = writeStorageSafe(STORAGE_KEYS.passport, nextPassport);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }
    set({ passport: nextPassport, lastStorageError: null });
    return { ok: true };
  },

  submitFeedback: ({ profileId, stampId, rating, highlights, suggestion }) => {
    const trimmedProfileId = profileId.trim();
    const cleanedHighlights = highlights.map((h) => h.trim()).filter(Boolean);
    const cleanedSuggestion = suggestion?.trim() || undefined;
    if (
      !trimmedProfileId ||
      !isStampId(stampId) ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      (cleanedHighlights.length === 0 && (!cleanedSuggestion || cleanedSuggestion.length < 5))
    ) {
      return { ok: false, error: 'invalid-input' };
    }

    const previousPassport = get().passport;
    if (!previousPassport || !previousPassport.checkIns.some((c) => c.stampId === stampId)) {
      return { ok: false, error: 'not-checked-in' };
    }

    const destinationId = STAMP_TO_DESTINATION_ID[stampId];
    const nowIso = new Date().toISOString();
    const feedback: CheckInFeedback = {
      rating,
      highlights: cleanedHighlights,
      suggestion: cleanedSuggestion,
      submittedAt: nowIso,
    };

    const nextPassport: Passport = {
      ...previousPassport,
      checkIns: previousPassport.checkIns.map((c) =>
        c.stampId === stampId ? { ...c, feedback } : c,
      ),
    };

    const passportWrite = writeStorageSafe(STORAGE_KEYS.passport, nextPassport);
    if (!passportWrite.ok) {
      set({ lastStorageError: passportWrite.error ?? 'write-failed' });
      return { ok: false, error: passportWrite.error ?? 'write-failed' };
    }

    const stampMeta = STAMP_REGISTRY.find((s) => s.id === stampId);
    const feedbackKey = buildEventClaimKey(
      'bavi-v1',
      'feedback',
      `${trimmedProfileId}:${destinationId}`,
    );
    const rewardRes = useRewardStore.getState().creditReward({
      eventKey: feedbackKey,
      reason: `Gửi phản hồi trải nghiệm tại ${stampMeta?.name ?? stampId} (${destinationId})`,
      amount: CHECK_IN_REWARDS.FIRST_FEEDBACK_XU,
      source: 'feedback',
    });

    if (!rewardRes.ok && !rewardRes.duplicate) {
      rollbackPassportStorage(previousPassport);
      set({ lastStorageError: rewardRes.error as StorageErrorCode });
      return {
        ok: false,
        error: (rewardRes.error as StorageErrorCode) ?? 'write-failed',
      };
    }

    set({ passport: nextPassport, lastStorageError: null });
    return {
      ok: true,
      bonusXu: rewardRes.ok ? (rewardRes.deltaXu ?? 0) : 0,
      alreadyRewarded: Boolean(rewardRes.duplicate),
    };
  },

  clearStorageError: () => set({ lastStorageError: null }),

  resetPassportForDemo: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.passport);
      }
    } catch {
      // Ignore unavailable storage during demo reset
    }
    set({ passport: null, hydrated: true, lastStorageError: null });
  },
}));
