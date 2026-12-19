import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STAMP_IDS } from '../src/constants';
import { resolveStampIdFromDemoCode } from '../src/data/passportData';
import { STORAGE_KEYS, writeStorageSafe } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  handleStorageSyncEvent,
  hydrateDeveloperBStores,
} from '../src/stores/syncDeveloperBBridge';
import {
  createEmptyPassport,
  usePassportStore,
} from '../src/stores/usePassportStore';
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

describe('B02 — Passport Check-in, 12 Stamps, Memories, Feedback & Milestones', () => {
  it('resolves demo codes and maps P01 check-in to D01 with +30 Xu and Header Bridge sync', () => {
    expect(resolveStampIdFromDemoCode('bavi-p01')).toBe('P01');
    expect(resolveStampIdFromDemoCode('P12')).toBe('P12');
    expect(resolveStampIdFromDemoCode('INVALID')).toBeNull();

    useProfileStore.getState().createProfile({
      displayName: 'Đoàn Thuỳ Dương',
      acceptedTerms: true,
    });

    const res = usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      method: 'alt-code-demo',
    });

    expect(res.ok).toBe(true);
    expect(res.destinationId).toBe('D01');
    expect(res.checkInXu).toBe(30);
    expect(res.totalStamps).toBe(1);

    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(40); // +10 init + 30 P01
    expect(useHeaderBridge.getState().stampCount).toBe(1);
    expect(useHeaderBridge.getState().visitedDestinationIds).toEqual(['D01']);
    expect(useHeaderBridge.getState().greenCoins).toBe(40);
  });

  it('prevents duplicate check-in on the same stamp without awarding Xu twice', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Minh Khôi',
      acceptedTerms: true,
    });

    const first = usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });
    expect(first.ok).toBe(true);

    const dup = usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });
    expect(dup.ok).toBe(false);
    expect(dup.duplicate).toBe(true);
    expect(usePassportStore.getState().passport?.checkIns.length).toBe(1);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(40);
  });

  it('awards +5 Xu only on the first memory photo per place and preserves Xu on edit/delete', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Ngọc Mai',
      acceptedTerms: true,
    });
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });

    // First memory with photo -> +5 Xu
    const mem1 = usePassportStore.getState().saveMemory({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      photoDataUrl: 'data:image/jpeg;base64,AAA',
      caption: 'Săn mây sớm ở Vườn quốc gia',
    });
    expect(mem1.ok).toBe(true);
    expect(mem1.bonusXu).toBe(5);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(45);

    // Second photo at same place -> 0 Xu
    const mem2 = usePassportStore.getState().saveMemory({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      photoDataUrl: 'data:image/jpeg;base64,BBB',
      caption: 'Rừng thông cốt 400 m',
    });
    expect(mem2.ok).toBe(true);
    expect(mem2.bonusXu).toBe(0);

    // Edit & delete -> never re-awards or deducts Xu
    const edited = usePassportStore.getState().saveMemory({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      memoryId: mem1.memory!.id,
      photoDataUrl: 'data:image/jpeg;base64,CCC',
      caption: 'Cập nhật ghi chú',
    });
    expect(edited.ok).toBe(true);
    expect(edited.bonusXu).toBe(0);

    const deleted = usePassportStore.getState().deleteMemory(mem1.memory!.id);
    expect(deleted.ok).toBe(true);
    expect(usePassportStore.getState().passport?.memories?.length).toBe(1);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(45);
  });

  it('awards +5 Xu for first valid feedback regardless of star rating (max 40 Xu/place)', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Hoàng Long',
      acceptedTerms: true,
    });
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });
    usePassportStore.getState().saveMemory({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      photoDataUrl: 'data:image/jpeg;base64,AAA',
      caption: 'Kỷ niệm đẹp',
    });

    // Even 1-star valid feedback earns +5 Xu
    const fb1 = usePassportStore.getState().submitFeedback({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      rating: 1,
      highlights: ['Cảnh quan thiên nhiên'],
      suggestion: 'Cần thêm biển chỉ dẫn trên đồi',
    });
    expect(fb1.ok).toBe(true);
    expect(fb1.bonusXu).toBe(5);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(50); // 10 init + 40 max for P01

    // Submitting feedback again does not grant duplicate Xu
    const fb2 = usePassportStore.getState().submitFeedback({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
      rating: 5,
      highlights: ['Chất lượng dịch vụ'],
    });
    expect(fb2.ok).toBe(true);
    expect(fb2.bonusXu).toBe(0);
    expect(fb2.alreadyRewarded).toBe(true);
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(50);
  });

  it('unlocks Level 2..5 milestones across all 12 stamps with 590 Xu and 10 lucky turns total', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Đại sứ Ba Vì',
      acceptedTerms: true,
    });

    for (let i = 0; i < STAMP_IDS.length; i += 1) {
      const res = usePassportStore.getState().checkInStamp({
        profileId: 'bavi-user-000001',
        stampId: STAMP_IDS[i],
      });
      expect(res.ok).toBe(true);

      if (i + 1 === 3) {
        expect(res.milestoneBonusXu).toBe(20);
        expect(res.luckyTurnsGranted).toBe(1);
      } else if (i + 1 === 6) {
        expect(res.milestoneBonusXu).toBe(40);
        expect(res.luckyTurnsGranted).toBe(2);
      } else if (i + 1 === 9) {
        expect(res.milestoneBonusXu).toBe(60);
        expect(res.luckyTurnsGranted).toBe(3);
      } else if (i + 1 === 12) {
        expect(res.milestoneBonusXu).toBe(100);
        expect(res.luckyTurnsGranted).toBe(4);
      }
    }

    // 10 (init) + 360 (12*30) + 20 + 40 + 60 + 100 = 590 Xu
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(590);
    expect(useRewardStore.getState().snapshot.luckyTree.availableTurns).toBe(10);
    expect(useHeaderBridge.getState().stampCount).toBe(12);
    expect(useHeaderBridge.getState().passportLevelTitle).toBe('Đại sứ Ba Vì');
    expect(useHeaderBridge.getState().visitedDestinationIds).toHaveLength(12);
  });

  it('persists stamps, memories, feedback, and visited destinations across reload', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thanh Thảo',
      acceptedTerms: true,
    });
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P05',
    });
    usePassportStore.getState().saveMemory({
      profileId: 'bavi-user-000001',
      stampId: 'P05',
      caption: 'Thăm khu di tích K9',
    });
    usePassportStore.getState().submitFeedback({
      profileId: 'bavi-user-000001',
      stampId: 'P05',
      rating: 5,
      highlights: ['Giá trị văn hóa và lịch sử'],
    });

    resetRamStoresOnly();
    hydrateDeveloperBStores();

    expect(usePassportStore.getState().passport?.checkIns).toHaveLength(1);
    expect(usePassportStore.getState().passport?.memories).toHaveLength(1);
    expect(usePassportStore.getState().passport?.checkIns[0].feedback?.rating).toBe(5);
    expect(useHeaderBridge.getState().stampCount).toBe(1);
    expect(useHeaderBridge.getState().visitedDestinationIds).toEqual(['D09']);
  });

  it('rolls back bavi:v1:passport cleanly if reward commit hits QuotaExceededError', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Tuấn Anh',
      acceptedTerms: true,
    });

    const existingStorage = new Map<string, string>();
    const rawProfile = globalThis.localStorage.getItem(STORAGE_KEYS.profile);
    const rawRewards = globalThis.localStorage.getItem(STORAGE_KEYS.rewards);
    if (rawProfile) existingStorage.set(STORAGE_KEYS.profile, rawProfile);
    if (rawRewards) existingStorage.set(STORAGE_KEYS.rewards, rawRewards);

    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    const store = installMockStorage({
      failOnKey: STORAGE_KEYS.rewards,
      throwOnSet: quotaErr,
    });
    for (const [k, v] of existingStorage.entries()) {
      store.set(k, v);
    }

    const res = usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });

    expect(res.ok).toBe(false);
    expect(res.error).toBe('quota-exceeded');
    expect(usePassportStore.getState().passport).toBeNull();
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.passport)).toBeNull();
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10);
  });

  it('rehydrates passport and Header Bridge on cross-tab storage sync', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Quỳnh Anh',
      acceptedTerms: true,
    });

    const externalPassport = {
      ...createEmptyPassport('bavi-user-000001'),
      checkIns: [
        {
          stampId: 'P10',
          destinationId: 'D13',
          date: new Date().toISOString(),
          method: 'qr-demo' as const,
        },
      ],
    };
    const writeRes = writeStorageSafe(STORAGE_KEYS.passport, externalPassport);
    expect(writeRes.ok).toBe(true);

    handleStorageSyncEvent(STORAGE_KEYS.passport);

    expect(usePassportStore.getState().passport?.checkIns).toHaveLength(1);
    expect(useHeaderBridge.getState().stampCount).toBe(1);
    expect(useHeaderBridge.getState().visitedDestinationIds).toEqual(['D13']);
  });

  it('resets bavi:v1:passport on resetDemoProfile while preserving Dev A destination favorites', () => {
    useHeaderBridge.getState().syncDeveloperASummary({ destinationFavoritesCount: 5 });
    useProfileStore.getState().createProfile({
      displayName: 'Hải Yến',
      acceptedTerms: true,
    });
    usePassportStore.getState().checkInStamp({
      profileId: 'bavi-user-000001',
      stampId: 'P01',
    });
    expect(useHeaderBridge.getState().stampCount).toBe(1);

    useProfileStore.getState().resetDemoProfile();

    expect(usePassportStore.getState().passport).toBeNull();
    expect(globalThis.localStorage.getItem(STORAGE_KEYS.passport)).toBeNull();
    expect(useHeaderBridge.getState().stampCount).toBe(0);
    expect(useHeaderBridge.getState().visitedDestinationIds).toEqual([]);
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(5);
    expect(useHeaderBridge.getState().favoritesCount).toBe(5);
  });
});
