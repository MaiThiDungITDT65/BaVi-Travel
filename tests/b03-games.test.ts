import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CONFIRMED_GAME_IDS, GAME_DEFINITIONS } from '../src/constants';
import {
  BAVI_QUIZ_QUESTIONS,
  calculateBaviFarmReward,
  calculateBaviQuizReward,
  calculateLandmarkGuessReward,
  getConfirmedGamesMetadata,
  LANDMARK_GUESS_QUESTIONS,
} from '../src/data/gamesData';
import { STORAGE_KEYS, writeStorageSafe } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  handleStorageSyncEvent,
  hydrateDeveloperBStores,
} from '../src/stores/syncDeveloperBBridge';
import {
  createDefaultGameProgress,
  isValidGameProgress,
  useGamesStore,
} from '../src/stores/useGamesStore';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import {
  createDefaultRewardSnapshot,
  deriveBalanceFromTransactions,
  useRewardStore,
} from '../src/stores/useRewardStore';

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

function installMockStorage(options?: { failOnKey?: string; throwOnSet?: Error }): Map<string, string> {
  const store = new Map<string, string>();
  const mock: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      if (options?.throwOnSet && (!options.failOnKey || options.failOnKey === key)) {
        throw options.throwOnSet;
      }
      store.set(key, value);
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: mock,
  });

  return store;
}

function resetRamStoresOnly() {
  useProfileStore.setState({ profile: null, hydrated: false, lastStorageError: null });
  usePassportStore.setState({ passport: null, hydrated: false, lastStorageError: null });
  useGamesStore.setState({
    progress: createDefaultGameProgress(),
    hydrated: false,
    lastStorageError: null,
  });
  useRewardStore.setState({
    snapshot: createDefaultRewardSnapshot(),
    hydrated: false,
    lastStorageError: null,
  });
  resetHeaderBridge();
}

beforeEach(() => {
  installMockStorage();
  resetRamStoresOnly();
});

afterEach(() => {
  if (originalLocalStorageDescriptor) {
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

describe('B03 — Three Confirmed Games & Delta Reward Mechanics', () => {
  it('enforces strictly 3 confirmed games and rejects unknown 4th game keys', () => {
    expect(CONFIRMED_GAME_IDS).toEqual(['bavi-quiz', 'landmark-guess', 'bavi-farm']);
    expect(GAME_DEFINITIONS).toHaveLength(3);
    expect(getConfirmedGamesMetadata().map((g) => g.id)).toEqual([
      'bavi-quiz',
      'landmark-guess',
      'bavi-farm',
    ]);
    expect(BAVI_QUIZ_QUESTIONS).toHaveLength(10);
    expect(LANDMARK_GUESS_QUESTIONS).toHaveLength(5);

    expect(
      isValidGameProgress({
        resultsByGameId: {
          'green-tourist-4th-game': { gameId: 'green-tourist-4th-game', bestReward: 25, bestScore: 5 },
        },
        totalCompletedGames: 1,
      }),
    ).toBe(false);
  });

  it('computes exact reward tables for all 3 games', () => {
    // Game 01: Bạn hiểu Ba Vì đến đâu?
    expect(calculateBaviQuizReward(0)).toBe(0);
    expect(calculateBaviQuizReward(6)).toBe(0);
    expect(calculateBaviQuizReward(7)).toBe(15);
    expect(calculateBaviQuizReward(8)).toBe(15);
    expect(calculateBaviQuizReward(9)).toBe(20);
    expect(calculateBaviQuizReward(10)).toBe(25);

    // Game 02: Nhìn hình đoán địa danh
    expect(calculateLandmarkGuessReward(0)).toBe(0);
    expect(calculateLandmarkGuessReward(2)).toBe(0);
    expect(calculateLandmarkGuessReward(3)).toBe(10);
    expect(calculateLandmarkGuessReward(4)).toBe(15);
    expect(calculateLandmarkGuessReward(5)).toBe(20);

    // Game 03: Nông trại Ba Vì
    expect(calculateBaviFarmReward(-10)).toBe(0);
    expect(calculateBaviFarmReward(49)).toBe(0);
    expect(calculateBaviFarmReward(50)).toBe(10);
    expect(calculateBaviFarmReward(99)).toBe(10);
    expect(calculateBaviFarmReward(100)).toBe(15);
    expect(calculateBaviFarmReward(149)).toBe(15);
    expect(calculateBaviFarmReward(150)).toBe(25);
    expect(calculateBaviFarmReward(200)).toBe(25);
  });

  it('awards delta Xu only on best reward improvement and +1 lucky turn once per game', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Minh Quân',
      acceptedTerms: true,
    });

    // Attempt 1: 7/10 => 15 Xu + 1 lucky turn
    const a1 = useGamesStore.getState().recordGameAttempt({
      gameId: 'bavi-quiz',
      score: 7,
      hasProfile: true,
    });
    expect(a1.ok).toBe(true);
    expect(a1.reward).toEqual({
      gameId: 'bavi-quiz',
      score: 7,
      earnedReward: 15,
      deltaXu: 15,
      luckyTurnsGranted: 1,
    });
    expect(useHeaderBridge.getState().greenCoins).toBe(25); // 10 init + 15
    expect(useHeaderBridge.getState().availableLuckyTurns).toBe(1);

    // Attempt 2: lower/equal score (8/10 = 15 Xu) => 0 delta Xu, 0 turns
    const a2 = useGamesStore.getState().recordGameAttempt({
      gameId: 'bavi-quiz',
      score: 8,
      hasProfile: true,
    });
    expect(a2.reward?.deltaXu).toBe(0);
    expect(a2.reward?.luckyTurnsGranted).toBe(0);
    expect(useHeaderBridge.getState().greenCoins).toBe(25);

    // Attempt 3: 10/10 = 25 Xu => +10 delta Xu only, 0 extra turns
    const a3 = useGamesStore.getState().recordGameAttempt({
      gameId: 'bavi-quiz',
      score: 10,
      hasProfile: true,
    });
    expect(a3.reward).toEqual({
      gameId: 'bavi-quiz',
      score: 10,
      earnedReward: 25,
      deltaXu: 10,
      luckyTurnsGranted: 0,
    });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(35);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(1);
    expect(useGamesStore.getState().progress.totalCompletedGames).toBe(1);
  });

  it('supports guest mode without persisting to LocalStorage', () => {
    const guestRes = useGamesStore.getState().recordGameAttempt({
      gameId: 'landmark-guess',
      score: 5,
      hasProfile: false,
    });

    expect(guestRes.ok).toBe(true);
    expect(guestRes.guestMode).toBe(true);
    expect(guestRes.reward?.earnedReward).toBe(20);
    expect(guestRes.reward?.deltaXu).toBe(0);
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.games)).toBeNull();
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.rewards)).toBeNull();
  });

  it('handles reload persistence, QuotaExceededError rollback, cross-tab sync, and demo reset', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thuỳ Dương',
      acceptedTerms: true,
    });

    // Complete Game 02 (4/5 => 15 Xu + 1 turn)
    useGamesStore.getState().recordGameAttempt({
      gameId: 'landmark-guess',
      score: 4,
      hasProfile: true,
    });

    // Simulate reload
    resetRamStoresOnly();
    hydrateDeveloperBStores();
    expect(useGamesStore.getState().progress.resultsByGameId['landmark-guess']?.bestReward).toBe(15);
    expect(useHeaderBridge.getState().greenCoins).toBe(25);
    expect(useHeaderBridge.getState().availableLuckyTurns).toBe(1);

    // Simulate QuotaExceededError when committing reward for Game 03 -> bavi:v1:games rolls back
    const snapshotStorage = new Map<string, string>();
    for (const key of [STORAGE_KEYS.profile, STORAGE_KEYS.games, STORAGE_KEYS.rewards]) {
      const val = globalThis.localStorage.getItem(key);
      if (val) snapshotStorage.set(key, val);
    }
    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    const failStore = installMockStorage({
      failOnKey: STORAGE_KEYS.rewards,
      throwOnSet: quotaErr,
    });
    for (const [k, v] of snapshotStorage.entries()) {
      failStore.set(k, v);
    }

    const failedAttempt = useGamesStore.getState().recordGameAttempt({
      gameId: 'bavi-farm',
      score: 165,
      hasProfile: true,
    });
    expect(failedAttempt.ok).toBe(false);
    expect(failedAttempt.error).toBe('quota-exceeded');
    expect(useGamesStore.getState().progress.resultsByGameId['bavi-farm']).toBeUndefined();
    expect(useHeaderBridge.getState().greenCoins).toBe(25);

    // Restore normal storage and test cross-tab sync
    const normalStore = installMockStorage();
    for (const [k, v] of snapshotStorage.entries()) {
      normalStore.set(k, v);
    }
    const externalProgress = {
      resultsByGameId: {
        ...useGamesStore.getState().progress.resultsByGameId,
        'bavi-farm': {
          gameId: 'bavi-farm' as const,
          bestScore: 165,
          bestReward: 25,
          attempts: 1,
          firstCompletionLuckyTurnGranted: true,
        },
      },
      totalCompletedGames: 2,
    };
    writeStorageSafe(STORAGE_KEYS.games, externalProgress);
    handleStorageSyncEvent(STORAGE_KEYS.games);
    expect(useGamesStore.getState().progress.totalCompletedGames).toBe(2);

    // Reset demo clears bavi:v1:games
    useProfileStore.getState().resetDemoProfile();
    expect(useGamesStore.getState().progress.totalCompletedGames).toBe(0);
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.games)).toBeNull();
  });
});
