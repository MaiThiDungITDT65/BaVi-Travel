import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import { hydrateDeveloperBStores } from '../src/stores/syncDeveloperBBridge';
import { createDefaultGameProgress, useGamesStore } from '../src/stores/useGamesStore';
import {
  createDefaultMissionsState,
  evaluateGreenTravelTasks,
  useMissionsStore,
} from '../src/stores/useMissionsStore';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import {
  createDefaultRewardSnapshot,
  deriveBalanceFromTransactions,
  getEffectiveDailyUsedTurns,
  hasClaimedNv20Today,
  useRewardStore,
} from '../src/stores/useRewardStore';
import { toLocalDateKey } from '../src/utils';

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
  useMissionsStore.setState({
    state: createDefaultMissionsState(),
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

describe('B04 — Hái lộc Ba Vì, NV20 & Nhiệm vụ du lịch xanh', () => {
  it('rejects picking when availableTurns is 0 without modifying balance', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Lan Hương',
      acceptedTerms: true,
    });

    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(0);
    const res = useRewardStore.getState().pickLuckyBlessing({
      profileId: 'bavi-user-000001',
    });

    expect(res).toEqual({ ok: false, error: 'no-turns' });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10); // Only initial profile bonus
  });

  it('enforces exact daily NV20 milestones (19=190, 20=450, 21=460, 25=500, 26=rejected)', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thuỳ Dương',
      acceptedTerms: true,
    });
    // Grant 30 task-earned turns
    const grantRes = useRewardStore.getState().creditReward({
      eventKey: 'test:grant-30-turns',
      reason: 'Cấp lượt test mốc 25 ngày',
      amount: 0,
      source: 'lucky-tree',
      luckyTurnsGranted: 30,
    });
    expect(grantRes.ok).toBe(true);

    const day1 = new Date(2026, 11, 16, 10, 0, 0);
    const day1Key = toLocalDateKey(day1);
    const luckySum = () =>
      useRewardStore
        .getState()
        .snapshot.ledger.transactions.filter(
          (tx) => tx.source === 'lucky-tree' || tx.source === 'lucky-tree-nv20',
        )
        .reduce((sum, tx) => sum + tx.amount, 0);

    // 1..19 picks -> 190 Xu, NV20 not triggered
    for (let i = 1; i <= 19; i += 1) {
      const pick = useRewardStore.getState().pickLuckyBlessing({
        profileId: 'bavi-user-000001',
        now: day1,
      });
      expect(pick.ok).toBe(true);
      expect(pick.xuAwarded).toBe(10);
      expect(pick.nv20BonusAwarded).toBe(0);
    }
    expect(luckySum()).toBe(190);
    expect(hasClaimedNv20Today(useRewardStore.getState().snapshot, 'bavi-user-000001', day1Key)).toBe(
      false,
    );

    // 20th pick -> +10 turn Xu and +250 NV20 Xu as TWO independent ledger transactions => 450 Xu
    const pick20 = useRewardStore.getState().pickLuckyBlessing({
      profileId: 'bavi-user-000001',
      now: day1,
    });
    expect(pick20.ok).toBe(true);
    expect(pick20.xuAwarded).toBe(10);
    expect(pick20.nv20BonusAwarded).toBe(250);
    expect(luckySum()).toBe(450);

    const txs = useRewardStore.getState().snapshot.ledger.transactions;
    const nv20Txs = txs.filter((t) => t.source === 'lucky-tree-nv20');
    expect(nv20Txs).toHaveLength(1);
    expect(nv20Txs[0].amount).toBe(250);

    // Simulate reload at turn 20 -> still only 1 NV20 claim
    resetRamStoresOnly();
    hydrateDeveloperBStores();
    expect(hasClaimedNv20Today(useRewardStore.getState().snapshot, 'bavi-user-000001', day1Key)).toBe(
      true,
    );

    // 21st pick -> 460 Xu (no second NV20)
    const pick21 = useRewardStore.getState().pickLuckyBlessing({
      profileId: 'bavi-user-000001',
      now: day1,
    });
    expect(pick21.ok).toBe(true);
    expect(pick21.nv20BonusAwarded).toBe(0);
    expect(luckySum()).toBe(460);

    // 22..25 picks -> 500 Xu
    for (let i = 22; i <= 25; i += 1) {
      const pick = useRewardStore.getState().pickLuckyBlessing({
        profileId: 'bavi-user-000001',
        now: day1,
      });
      expect(pick.ok).toBe(true);
    }
    expect(luckySum()).toBe(500);
    expect(useRewardStore.getState().snapshot.luckyTree.dailyState.usedTurns).toBe(25);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(5);

    // 26th pick on same day -> rejected, remainingTurns & balance untouched
    const pick26 = useRewardStore.getState().pickLuckyBlessing({
      profileId: 'bavi-user-000001',
      now: day1,
    });
    expect(pick26).toEqual({ ok: false, error: 'daily-limit-reached' });
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(5);
    expect(luckySum()).toBe(500);

    // Reload at turn 25 -> daily limit & 500 Xu remain intact
    resetRamStoresOnly();
    hydrateDeveloperBStores();
    expect(useRewardStore.getState().snapshot.luckyTree.dailyState.usedTurns).toBe(25);
    expect(luckySum()).toBe(500);
  });

  it('resets daily counter on local day rollover while preserving balance, turns, and ledger', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Hoàng Minh',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:grant-45-turns',
      reason: 'Cấp lượt test qua ngày',
      amount: 0,
      source: 'lucky-tree',
      luckyTurnsGranted: 45,
    });

    const day1 = new Date(2026, 11, 16, 23, 59, 0);
    const day2 = new Date(2026, 11, 17, 0, 1, 0);

    for (let i = 1; i <= 25; i += 1) {
      expect(
        useRewardStore.getState().pickLuckyBlessing({
          profileId: 'bavi-user-000001',
          now: day1,
        }).ok,
      ).toBe(true);
    }
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(20);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(510); // 10 init + 500 lucky+NV20

    // Effective daily turns for day2 is 0
    expect(
      getEffectiveDailyUsedTurns(
        useRewardStore.getState().snapshot.luckyTree,
        toLocalDateKey(day2),
      ),
    ).toBe(0);

    // Pick 20 turns on day2 -> triggers day2 NV20 once!
    for (let i = 1; i <= 20; i += 1) {
      const pick = useRewardStore.getState().pickLuckyBlessing({
        profileId: 'bavi-user-000001',
        now: day2,
      });
      expect(pick.ok).toBe(true);
      if (i === 20) {
        expect(pick.nv20BonusAwarded).toBe(250);
      }
    }

    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(0);
    expect(useRewardStore.getState().snapshot.luckyTree.dailyState.date).toBe('2026-12-17');
    expect(useRewardStore.getState().snapshot.luckyTree.dailyState.usedTurns).toBe(20);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(510 + 450); // 960 Xu
  });

  it('rolls back cleanly on QuotaExceededError at turn 20 without corrupting state', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Bảo Ngọc',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:grant-20-turns',
      reason: 'Cấp lượt test quota',
      amount: 0,
      source: 'lucky-tree',
      luckyTurnsGranted: 20,
    });

    const day1 = new Date(2026, 11, 16, 14, 0, 0);
    for (let i = 1; i <= 19; i += 1) {
      useRewardStore.getState().pickLuckyBlessing({
        profileId: 'bavi-user-000001',
        now: day1,
      });
    }

    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    installMockStorage({ throwOnSet: quotaErr });

    const failed20 = useRewardStore.getState().pickLuckyBlessing({
      profileId: 'bavi-user-000001',
      now: day1,
    });

    expect(failed20.ok).toBe(false);
    expect(failed20.error).toBe('quota-exceeded');
    expect(useRewardStore.getState().snapshot.luckyTree.dailyState.usedTurns).toBe(19);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(1);
    expect(
      hasClaimedNv20Today(useRewardStore.getState().snapshot, 'bavi-user-000001', '2026-12-16'),
    ).toBe(false);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(200); // 10 init + 190
  });

  it('tracks Bộ 3 Nhiệm vụ du lịch xanh accurately, grants +2 turns once, and resets cleanly', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Ngọc Anh',
      acceptedTerms: true,
    });

    // Heritage check-in (P05 -> D09) does NOT satisfy green-2 (nature only)
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P05',
    });
    usePassportStore.getState().submitFeedback({
      profileId: 'bavi-user-000001',
      stampId: 'P05',
      rating: 5,
      highlights: ['Giá trị văn hóa và lịch sử'],
    });
    useMissionsStore.getState().completeGreenTaskOne();

    let tasks = evaluateGreenTravelTasks(
      useMissionsStore.getState().state,
      usePassportStore.getState().passport,
    );
    expect(tasks.map((t) => t.completed)).toEqual([true, false, true]);

    const incompleteClaim = useMissionsStore.getState().claimGreenTravelReward({
      profileId: 'bavi-user-000001',
      passport: usePassportStore.getState().passport,
    });
    expect(incompleteClaim).toEqual({ ok: false, error: 'incomplete' });

    // Nature check-in (P01 -> D01) satisfies green-2
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });
    tasks = evaluateGreenTravelTasks(
      useMissionsStore.getState().state,
      usePassportStore.getState().passport,
    );
    expect(tasks.every((t) => t.completed)).toBe(true);

    const claimOk = useMissionsStore.getState().claimGreenTravelReward({
      profileId: 'bavi-user-000001',
      passport: usePassportStore.getState().passport,
    });
    expect(claimOk).toEqual({
      ok: true,
      luckyTurnsGranted: 2,
      badgeTitle: 'Hành trình xanh',
    });
    expect(useMissionsStore.getState().state.greenBadgeUnlocked).toBe(true);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(2);
    expect(useHeaderBridge.getState().availableLuckyTurns).toBe(2);

    // Duplicate claim rejected
    const claimDup = useMissionsStore.getState().claimGreenTravelReward({
      profileId: 'bavi-user-000001',
      passport: usePassportStore.getState().passport,
    });
    expect(claimDup).toEqual({ ok: false, duplicate: true });

    // Reset demo clears bavi:v1:missions
    useProfileStore.getState().resetDemoProfile();
    expect(useMissionsStore.getState().state.greenBadgeUnlocked).toBe(false);
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.missions)).toBeNull();
  });
});
