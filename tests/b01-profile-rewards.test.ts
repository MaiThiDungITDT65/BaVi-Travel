import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PASSPORT_MILESTONES } from '../src/constants';
import { STORAGE_KEYS, writeAtomicSnapshot } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  handleStorageSyncEvent,
  hydrateDeveloperBStores,
  syncDeveloperBBridge,
} from '../src/stores/syncDeveloperBBridge';
import { useProfileStore } from '../src/stores/useProfileStore';
import {
  createDefaultRewardSnapshot,
  deriveBalanceFromTransactions,
  isCanonicalRewardSnapshot,
  useRewardStore,
} from '../src/stores/useRewardStore';

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

function installMockStorage(options?: { throwOnSet?: Error }): Map<string, string> {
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
      if (options?.throwOnSet) throw options.throwOnSet;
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

describe('B01 — Local Profile & Canonical Reward Ledger', () => {
  it('creates a profile with BV-000001, persists it, grants +10 Xu Level 1 bonus, and syncs Header Bridge', () => {
    const res = useProfileStore.getState().createProfile({
      displayName: 'Nguyễn Minh An',
      demoEmail: 'an.demo@example.invalid',
      province: 'Hà Nội',
      interests: ['Thiên nhiên và khám phá'],
      acceptedTerms: true,
    });

    expect(res.ok).toBe(true);
    expect(res.profile?.passportCode).toBe('BV-000001');
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.profile)).toContain('Nguyễn Minh An');
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.rewards)).toContain('profile-init');

    const rewardState = useRewardStore.getState();
    expect(deriveBalanceFromTransactions(rewardState.snapshot.ledger.transactions)).toBe(
      PASSPORT_MILESTONES[0].bonusXu,
    );

    const bridge = useHeaderBridge.getState();
    expect(bridge.profileId).toBe('bavi-user-000001');
    expect(bridge.displayName).toBe('Nguyễn Minh An');
    expect(bridge.passportCode).toBe('BV-000001');
    expect(bridge.passportLevelTitle).toBe('Người khởi hành');
    expect(bridge.greenCoins).toBe(10);
  });

  it('prevents duplicate Xu claims for the same eventKey', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Du khách A',
      acceptedTerms: true,
    });

    const dupBonus = useRewardStore.getState().claimProfileInitBonus('bavi-user-000001');
    expect(dupBonus).toEqual({ ok: false, duplicate: true });

    const firstCredit = useRewardStore.getState().creditReward({
      eventKey: 'bavi-v1:check-in:D01',
      reason: 'Check-in Vườn quốc gia Ba Vì',
      amount: 30,
      source: 'check-in',
    });
    expect(firstCredit).toEqual({ ok: true, deltaXu: 30, luckyTurnsGranted: 0 });

    const secondCredit = useRewardStore.getState().creditReward({
      eventKey: 'bavi-v1:check-in:D01',
      reason: 'Check-in Vườn quốc gia Ba Vì',
      amount: 30,
      source: 'check-in',
    });
    expect(secondCredit).toEqual({ ok: false, duplicate: true });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(40);
  });

  it('updates profile, persists changes, and restores state cleanly on simulated reload', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Lan Anh',
      province: 'Hà Nội',
      acceptedTerms: true,
    });

    const updateRes = useProfileStore.getState().updateProfile({
      displayName: 'Trần Lan Anh',
      province: 'Hải Phòng',
    });
    expect(updateRes.ok).toBe(true);
    expect(useHeaderBridge.getState().displayName).toBe('Trần Lan Anh');

    // Simulate full browser reload (reset in-memory Zustand state, keep localStorage)
    resetRamStoresOnly();
    hydrateDeveloperBStores();

    expect(useProfileStore.getState().profile?.displayName).toBe('Trần Lan Anh');
    expect(useProfileStore.getState().profile?.province).toBe('Hải Phòng');
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10);
    expect(useHeaderBridge.getState().displayName).toBe('Trần Lan Anh');
    expect(useHeaderBridge.getState().greenCoins).toBe(10);
  });

  it('rejects negative balances in debitXu and awards only positive delta in creditGameDelta', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Minh Khoa',
      acceptedTerms: true,
    });

    const overDebit = useRewardStore.getState().debitXu({
      reason: 'Đổi voucher quá số dư',
      amount: 50,
      source: 'voucher-redeem',
    });
    expect(overDebit).toEqual({ ok: false, error: 'insufficient-balance' });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10);

    // First game attempt: 0 -> 15 Xu (+1 lucky turn)
    const game1 = useRewardStore.getState().creditGameDelta({
      gameId: 'bavi-quiz',
      oldBestReward: 0,
      newBestReward: 15,
      reason: 'Hoàn thành Bạn hiểu Ba Vì đến đâu',
      grantFirstCompletionTurn: true,
    });
    expect(game1).toEqual({ ok: true, deltaXu: 15, luckyTurnsGranted: 1 });

    // Replay with lower/equal reward: 15 -> 15 => 0 delta, no duplicate turn
    const gameReplaySame = useRewardStore.getState().creditGameDelta({
      gameId: 'bavi-quiz',
      oldBestReward: 15,
      newBestReward: 10,
      reason: 'Chơi lại điểm thấp hơn',
      grantFirstCompletionTurn: true,
    });
    expect(gameReplaySame).toEqual({ ok: true, deltaXu: 0, luckyTurnsGranted: 0 });

    // Replay with higher reward: 15 -> 25 => +10 delta only
    const gameReplayBetter = useRewardStore.getState().creditGameDelta({
      gameId: 'bavi-quiz',
      oldBestReward: 15,
      newBestReward: 25,
      reason: 'Phá kỷ lục Bạn hiểu Ba Vì đến đâu',
      grantFirstCompletionTurn: true,
    });
    expect(gameReplayBetter).toEqual({ ok: true, deltaXu: 10, luckyTurnsGranted: 0 });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(35);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(1);
    expect(useHeaderBridge.getState().greenCoins).toBe(35);
    expect(useHeaderBridge.getState().availableLuckyTurns).toBe(1);
  });

  it('preserves in-memory state and surfaces quota-exceeded when localStorage.setItem fails', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Hoàng Nam',
      acceptedTerms: true,
    });

    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    installMockStorage({ throwOnSet: quotaErr });

    const rewardWrite = useRewardStore.getState().creditReward({
      eventKey: 'bavi-v1:check-in:D05',
      reason: 'Check-in Thiên Sơn',
      amount: 30,
      source: 'check-in',
    });

    expect(rewardWrite.ok).toBe(false);
    expect(rewardWrite.error).toBe('quota-exceeded');
    expect(useRewardStore.getState().lastStorageError).toBe('quota-exceeded');
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10);
    expect(useHeaderBridge.getState().greenCoins).toBe(10);

    const profileWrite = useProfileStore.getState().updateProfile({
      displayName: 'Tên mới không thể lưu',
    });
    expect(profileWrite.ok).toBe(false);
    expect(profileWrite.error).toBe('quota-exceeded');
    expect(useProfileStore.getState().profile?.displayName).toBe('Hoàng Nam');
  });

  it('recovers cleanly from malformed JSON without overwriting raw stored strings', () => {
    const rawCorruptProfile = '{corrupt-profile-json';
    const rawCorruptRewards = '{corrupt-rewards-json';
    globalThis.localStorage.setItem(STORAGE_KEYS.profile, rawCorruptProfile);
    globalThis.localStorage.setItem(STORAGE_KEYS.rewards, rawCorruptRewards);

    hydrateDeveloperBStores();

    expect(useProfileStore.getState().profile).toBeNull();
    expect(useProfileStore.getState().lastStorageError).toBe('malformed-json');
    expect(useRewardStore.getState().lastStorageError).toBe('malformed-json');
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(0);

    // Original raw strings remain intact
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.profile)).toBe(rawCorruptProfile);
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.rewards)).toBe(rawCorruptRewards);
  });

  it('resets Developer B profile & rewards while preserving Developer A destination favorites', () => {
    useHeaderBridge.getState().syncDeveloperASummary({ destinationFavoritesCount: 4 });
    useProfileStore.getState().createProfile({
      displayName: 'Thảo Vy',
      acceptedTerms: true,
    });
    expect(useHeaderBridge.getState().favoritesCount).toBe(4);
    expect(useHeaderBridge.getState().greenCoins).toBe(10);

    useProfileStore.getState().resetDemoProfile();

    expect(useProfileStore.getState().profile).toBeNull();
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(0);
    expect(useHeaderBridge.getState().profileId).toBeNull();
    expect(useHeaderBridge.getState().greenCoins).toBe(0);
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(4);
    expect(useHeaderBridge.getState().favoritesCount).toBe(4);
  });

  it('rehydrates useRewardStore and updates Header Bridge on cross-tab storage sync', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thanh Hà',
      acceptedTerms: true,
    });
    syncDeveloperBBridge();
    expect(useHeaderBridge.getState().greenCoins).toBe(10);

    // Simulate another browser tab writing an updated canonical snapshot to LocalStorage
    const baseSnapshot = useRewardStore.getState().snapshot;
    const externalSnapshot = {
      ...baseSnapshot,
      ledger: {
        ...baseSnapshot.ledger,
        transactions: [
          ...baseSnapshot.ledger.transactions,
          {
            id: 'tx-external-1',
            reason: 'Cập nhật từ tab khác',
            amount: 30,
            createdAt: new Date().toISOString(),
            source: 'check-in' as const,
          },
        ],
      },
    };
    const written = writeAtomicSnapshot(
      STORAGE_KEYS.rewards,
      externalSnapshot,
      isCanonicalRewardSnapshot,
    );
    expect(written.ok).toBe(true);

    handleStorageSyncEvent(STORAGE_KEYS.rewards);

    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(40);
    expect(useHeaderBridge.getState().greenCoins).toBe(40);
  });
});
