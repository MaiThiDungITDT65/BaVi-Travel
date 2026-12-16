import { create } from 'zustand';
import { CONFIRMED_GAME_IDS, GAME_DEFINITIONS } from '../constants';
import { calculateGameReward } from '../data/gamesData';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type { GameId, GameProgress, GameResult, GameReward } from '../types';
import { isGameId } from '../utils';
import { useRewardStore } from './useRewardStore';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function createDefaultGameProgress(): GameProgress {
  return {
    resultsByGameId: {},
    totalCompletedGames: 0,
  };
}

function isValidGameResult(value: unknown, expectedGameId: GameId): value is GameResult {
  if (!isPlainObject(value)) return false;
  return (
    value.gameId === expectedGameId &&
    isNonNegativeInt(value.bestReward) &&
    isNonNegativeInt(value.bestScore) &&
    (value.attempts === undefined || isNonNegativeInt(value.attempts)) &&
    (value.lastPlayedAt === undefined || typeof value.lastPlayedAt === 'string') &&
    (value.firstCompletionLuckyTurnGranted === undefined ||
      typeof value.firstCompletionLuckyTurnGranted === 'boolean')
  );
}

export function isValidGameProgress(value: unknown): value is GameProgress {
  if (!isPlainObject(value)) return false;
  if (!isPlainObject(value.resultsByGameId)) return false;

  for (const [key, entry] of Object.entries(value.resultsByGameId)) {
    if (!isGameId(key)) {
      return false;
    }
    if (!isValidGameResult(entry, key)) {
      return false;
    }
  }

  return (
    isNonNegativeInt(value.totalCompletedGames) &&
    value.totalCompletedGames <= CONFIRMED_GAME_IDS.length
  );
}

function countCompletedGames(resultsByGameId: GameProgress['resultsByGameId']): number {
  let count = 0;
  for (const gameId of CONFIRMED_GAME_IDS) {
    const res = resultsByGameId[gameId];
    if (res && (res.bestReward > 0 || res.firstCompletionLuckyTurnGranted)) {
      count += 1;
    }
  }
  return count;
}

function rollbackGamesStorage(previousProgress: GameProgress, hadPersistedData: boolean): void {
  try {
    if (!hadPersistedData) {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.games);
      }
    } else {
      writeStorageSafe(STORAGE_KEYS.games, previousProgress);
    }
  } catch {
    // Ignore secondary rollback failure
  }
}

export interface RecordGameAttemptInput {
  gameId: GameId;
  score: number;
  hasProfile: boolean;
}

export interface RecordGameAttemptResult {
  ok: boolean;
  guestMode?: boolean;
  reward?: GameReward;
  error?: StorageErrorCode | 'invalid-input';
}

export interface GamesStoreState {
  progress: GameProgress;
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  recordGameAttempt: (input: RecordGameAttemptInput) => RecordGameAttemptResult;
  clearStorageError: () => void;
  resetGamesForDemo: () => void;
}

export const useGamesStore = create<GamesStoreState>((set, get) => ({
  progress: createDefaultGameProgress(),
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const res = readStorageSafe(STORAGE_KEYS.games, {
      fallback: createDefaultGameProgress(),
      validate: isValidGameProgress,
    });
    set({
      progress: res.value,
      hydrated: true,
      lastStorageError: res.ok ? null : (res.error ?? 'unavailable'),
    });
  },

  recordGameAttempt: ({ gameId, score, hasProfile }) => {
    if (!isGameId(gameId) || !Number.isFinite(score)) {
      return { ok: false, error: 'invalid-input' };
    }

    const normalizedScore = Math.max(0, Math.floor(score));
    const { earnedReward, completed } = calculateGameReward(gameId, score);

    if (!hasProfile) {
      return {
        ok: true,
        guestMode: true,
        reward: {
          gameId,
          score: normalizedScore,
          earnedReward,
          deltaXu: 0,
          luckyTurnsGranted: 0,
        },
      };
    }

    const previousProgress = get().progress;
    let hadPersistedData = false;
    try {
      hadPersistedData = Boolean(
        typeof globalThis !== 'undefined' &&
          globalThis.localStorage &&
          globalThis.localStorage.getItem(STORAGE_KEYS.games) !== null,
      );
    } catch {
      hadPersistedData = false;
    }

    const prevResult = previousProgress.resultsByGameId[gameId];
    const oldBestReward = prevResult?.bestReward ?? 0;
    const newBestReward = Math.max(oldBestReward, earnedReward);
    const deltaXu = Math.max(0, newBestReward - oldBestReward);
    const grantFirstCompletionTurn =
      completed && !prevResult?.firstCompletionLuckyTurnGranted;

    const nowIso = new Date().toISOString();
    const nextResults: GameProgress['resultsByGameId'] = {
      ...previousProgress.resultsByGameId,
      [gameId]: {
        gameId,
        bestScore: Math.max(prevResult?.bestScore ?? 0, normalizedScore),
        bestReward: newBestReward,
        attempts: (prevResult?.attempts ?? 0) + 1,
        lastPlayedAt: nowIso,
        firstCompletionLuckyTurnGranted: Boolean(
          prevResult?.firstCompletionLuckyTurnGranted || completed,
        ),
      },
    };

    const nextProgress: GameProgress = {
      resultsByGameId: nextResults,
      totalCompletedGames: countCompletedGames(nextResults),
    };

    const gamesWrite = writeStorageSafe(STORAGE_KEYS.games, nextProgress);
    if (!gamesWrite.ok) {
      set({ lastStorageError: gamesWrite.error ?? 'write-failed' });
      return { ok: false, error: gamesWrite.error ?? 'write-failed' };
    }

    let luckyTurnsGranted = 0;
    if (deltaXu > 0 || grantFirstCompletionTurn) {
      const gameMeta = GAME_DEFINITIONS.find((g) => g.id === gameId);
      const rewardRes = useRewardStore.getState().creditGameDelta({
        gameId,
        oldBestReward,
        newBestReward,
        reason:
          oldBestReward > 0
            ? `Phá kỷ lục trò chơi: ${gameMeta?.title ?? gameId}`
            : `Hoàn thành trò chơi: ${gameMeta?.title ?? gameId}`,
        grantFirstCompletionTurn,
      });

      if (!rewardRes.ok) {
        rollbackGamesStorage(previousProgress, hadPersistedData);
        set({ lastStorageError: rewardRes.error as StorageErrorCode });
        return {
          ok: false,
          error: (rewardRes.error as StorageErrorCode) ?? 'write-failed',
        };
      }
      luckyTurnsGranted = rewardRes.luckyTurnsGranted ?? 0;
    }

    set({ progress: nextProgress, hydrated: true, lastStorageError: null });
    return {
      ok: true,
      guestMode: false,
      reward: {
        gameId,
        score: normalizedScore,
        earnedReward,
        deltaXu,
        luckyTurnsGranted,
      },
    };
  },

  clearStorageError: () => set({ lastStorageError: null }),

  resetGamesForDemo: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.games);
      }
    } catch {
      // Ignore unavailable storage during demo reset
    }
    set({
      progress: createDefaultGameProgress(),
      hydrated: true,
      lastStorageError: null,
    });
  },
}));
