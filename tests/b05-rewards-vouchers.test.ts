import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { VOUCHER_IDS } from '../src/constants';
import { VOUCHER_BY_ID, VOUCHER_CATALOG } from '../src/data/vouchersData';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import { hydrateDeveloperBStores } from '../src/stores/syncDeveloperBBridge';
import { createDefaultGameProgress, useGamesStore } from '../src/stores/useGamesStore';
import { createDefaultMissionsState, useMissionsStore } from '../src/stores/useMissionsStore';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import {
  createDefaultRewardSnapshot,
  deriveBalanceFromTransactions,
  getEffectiveVoucherStock,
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

describe('B05 — Voucher Catalog V01–V20, Atomic Redemption & Wallet', () => {
  it('defines all 20 vouchers V01–V20 and blocks coming-soon items V19 and V20', () => {
    expect(VOUCHER_CATALOG).toHaveLength(20);
    expect(VOUCHER_CATALOG.map((v) => v.id)).toEqual(VOUCHER_IDS);

    expect(VOUCHER_BY_ID.V19.availabilityStatus).toBe('coming-soon');
    expect(VOUCHER_BY_ID.V19.comingSoonNote).toBe(
      'Sắp ra mắt - Dự kiến cuối năm 2029 đến đầu năm 2030',
    );
    expect(VOUCHER_BY_ID.V20.availabilityStatus).toBe('coming-soon');
    expect(VOUCHER_BY_ID.V20.comingSoonNote).toBe(
      'Sắp ra mắt - Dự kiến cuối năm 2029 đến đầu năm 2030',
    );

    useProfileStore.getState().createProfile({
      displayName: 'Minh Anh',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:xu-1000',
      reason: 'Nạp Xu test',
      amount: 1000,
      source: 'game',
    });

    const v19Res = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V19',
      stampCount: 12,
    });
    expect(v19Res).toEqual({ ok: false, error: 'coming-soon' });

    const v20Res = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V20',
      stampCount: 12,
    });
    expect(v20Res).toEqual({ ok: false, error: 'coming-soon' });
  });

  it('redeems atomically, deducts Xu, decrements stock, sets 30-day expiry, and syncs Header Bridge', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thuỳ Dương',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:xu-190',
      reason: 'Cấp 190 Xu test',
      amount: 190,
      source: 'game',
    });

    const now = new Date('2026-12-16T10:00:00.000Z');
    const stockBefore = getEffectiveVoucherStock(useRewardStore.getState().snapshot, 'V02');
    const redeemRes = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V02',
      stampCount: 0,
      now,
    });

    expect(redeemRes.ok).toBe(true);
    expect(redeemRes.userVoucher?.code).toMatch(/^DEMO-BV-V02-\d{3}$/);
    expect(redeemRes.userVoucher?.status).toBe('active');
    expect(redeemRes.userVoucher?.expiresAt).toBe('2027-01-15T10:00:00.000Z');

    // 10 init + 190 - 100 (V02) = 100 Xu
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(100);
    expect(getEffectiveVoucherStock(useRewardStore.getState().snapshot, 'V02')).toBe(
      stockBefore - 1,
    );
    expect(useHeaderBridge.getState().greenCoins).toBe(100);
    expect(useHeaderBridge.getState().activeVoucherCount).toBe(1);
  });

  it('rejects insufficient Xu with exact missingXu and prevents negative balance', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Thanh Sơn',
      acceptedTerms: true,
    }); // starts with 10 Xu

    const res = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V01', // costs 50 Xu
      stampCount: 0,
    });

    expect(res).toEqual({
      ok: false,
      error: 'insufficient-balance',
      missingXu: 40,
    });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(10);
  });

  it('enforces stamp requirements, duplicate redemption guard, and out-of-stock check', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Khánh Linh',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:xu-500',
      reason: 'Cấp 500 Xu test',
      amount: 500,
      source: 'game',
    });

    // V17 requires 3 stamps
    const noStamps = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V17',
      stampCount: 2,
    });
    expect(noStamps).toEqual({
      ok: false,
      error: 'insufficient-stamps',
      requiredStamps: 3,
    });

    // With 3 stamps -> succeeds
    const okRedeem = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V17',
      stampCount: 3,
    });
    expect(okRedeem.ok).toBe(true);

    // Duplicate redemption of V17 -> rejected
    const dupRedeem = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V17',
      stampCount: 3,
    });
    expect(dupRedeem).toEqual({ ok: false, error: 'already-redeemed' });

    // Out-of-stock V01 -> rejected
    const cur = useRewardStore.getState().snapshot;
    useRewardStore.getState().commitSnapshot({
      ...cur,
      voucherStockById: { ...cur.voucherStockById, V01: 0 },
    });
    const outOfStock = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V01',
      stampCount: 0,
    });
    expect(outOfStock).toEqual({ ok: false, error: 'out-of-stock' });
  });

  it('handles markVoucherUsed, automatic expiry transition, QuotaExceededError rollback, and reload persistence', () => {
    useProfileStore.getState().createProfile({
      displayName: 'Quang Huy',
      acceptedTerms: true,
    });
    useRewardStore.getState().creditReward({
      eventKey: 'test:xu-500',
      reason: 'Cấp 500 Xu test',
      amount: 500,
      source: 'game',
    });

    const redeemedAt = new Date('2026-12-16T08:00:00.000Z');
    const r1 = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V01',
      stampCount: 0,
      now: redeemedAt,
    });
    const r2 = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V15',
      stampCount: 0,
      now: redeemedAt,
    });
    expect(r1.ok && r2.ok).toBe(true);
    expect(useHeaderBridge.getState().activeVoucherCount).toBe(2);

    // Mark V01 used -> activeVoucherCount becomes 1, double use blocked
    const markRes = useRewardStore.getState().markVoucherUsed({
      userVoucherId: r1.userVoucher!.id,
      now: new Date('2026-12-17T08:00:00.000Z'),
    });
    expect(markRes.ok).toBe(true);
    expect(markRes.userVoucher?.status).toBe('used');
    expect(useHeaderBridge.getState().activeVoucherCount).toBe(1);

    const doubleUse = useRewardStore.getState().markVoucherUsed({
      userVoucherId: r1.userVoucher!.id,
    });
    expect(doubleUse).toEqual({ ok: false, error: 'already-used' });

    // Advance 31 days -> syncExpiredVouchers transitions V15 to expired and blocks using it
    const after31Days = new Date('2027-01-16T08:00:00.000Z');
    useRewardStore.getState().syncExpiredVouchers(after31Days);
    const v15 = useRewardStore
      .getState()
      .snapshot.userVouchers.find((v) => v.id === r2.userVoucher!.id);
    expect(v15?.status).toBe('expired');
    expect(useHeaderBridge.getState().activeVoucherCount).toBe(0);

    const useExpired = useRewardStore.getState().markVoucherUsed({
      userVoucherId: r2.userVoucher!.id,
      now: after31Days,
    });
    expect(useExpired).toEqual({ ok: false, error: 'expired' });

    // Reload persistence restores vouchers and stock
    resetRamStoresOnly();
    hydrateDeveloperBStores();
    expect(useRewardStore.getState().snapshot.userVouchers).toHaveLength(2);
    expect(getEffectiveVoucherStock(useRewardStore.getState().snapshot, 'V01')).toBe(49);

    // QuotaExceededError during V16 redemption preserves balance and stock
    const balanceBeforeFail = deriveBalanceFromTransactions(
      useRewardStore.getState().snapshot.ledger.transactions,
    );
    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    installMockStorage({ throwOnSet: quotaErr });

    const failRedeem = useRewardStore.getState().redeemVoucher({
      profileId: 'bavi-user-000001',
      voucherId: 'V16',
      stampCount: 0,
    });
    expect(failRedeem).toEqual({ ok: false, error: 'quota-exceeded' });
    expect(
      deriveBalanceFromTransactions(useRewardStore.getState().snapshot.ledger.transactions),
    ).toBe(balanceBeforeFail);
    expect(useRewardStore.getState().snapshot.userVouchers).toHaveLength(2);
  });
});
