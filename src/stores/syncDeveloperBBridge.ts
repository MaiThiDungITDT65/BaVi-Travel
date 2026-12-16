import { useEffect } from 'react';
import { STORAGE_KEYS } from '../services/storage';
import { useHeaderBridge } from './bridge';
import { useGamesStore } from './useGamesStore';
import { useMissionsStore } from './useMissionsStore';
import {
  getPassportMilestoneForStampCount,
  getVisitedDestinationIds,
  usePassportStore,
} from './usePassportStore';
import { useProfileStore } from './useProfileStore';
import {
  countActiveVouchers,
  deriveBalanceFromTransactions,
  useRewardStore,
} from './useRewardStore';

let subscriptionsRegistered = false;

export function syncDeveloperBBridge(): void {
  const profile = useProfileStore.getState().profile;
  const passport = usePassportStore.getState().passport;
  const snapshot = useRewardStore.getState().snapshot;
  const bridge = useHeaderBridge.getState();

  if (!profile) {
    bridge.syncDeveloperBSummary({ profileId: null });
    return;
  }

  const stampCount = passport?.checkIns.length ?? 0;
  const visitedDestinationIds = getVisitedDestinationIds(passport);
  const milestone = getPassportMilestoneForStampCount(stampCount);

  bridge.syncDeveloperBSummary({
    profileId: profile.id,
    displayName: profile.displayName,
    passportCode: profile.passportCode ?? null,
    passportLevelTitle: milestone.title,
    stampCount,
    visitedDestinationIds,
    greenCoins: deriveBalanceFromTransactions(snapshot.ledger.transactions),
    availableLuckyTurns: snapshot.luckyTree.availableTurns,
    activeVoucherCount: countActiveVouchers(snapshot.userVouchers),
  });
}

export function ensureDeveloperBSubscriptions(): void {
  if (subscriptionsRegistered) return;
  subscriptionsRegistered = true;
  useProfileStore.subscribe(() => {
    syncDeveloperBBridge();
  });
  usePassportStore.subscribe(() => {
    syncDeveloperBBridge();
  });
  useRewardStore.subscribe(() => {
    syncDeveloperBBridge();
  });
}

export function hydrateDeveloperBStores(): void {
  ensureDeveloperBSubscriptions();
  useProfileStore.getState().hydrate();
  usePassportStore.getState().hydrate();
  useGamesStore.getState().hydrate();
  useMissionsStore.getState().hydrate();
  useRewardStore.getState().hydrate();
  syncDeveloperBBridge();
}

export function handleStorageSyncEvent(key: string | null): void {
  if (key === null || key === STORAGE_KEYS.profile) {
    useProfileStore.getState().hydrate();
  }
  if (key === null || key === STORAGE_KEYS.passport) {
    usePassportStore.getState().hydrate();
  }
  if (key === null || key === STORAGE_KEYS.games) {
    useGamesStore.getState().hydrate();
  }
  if (key === null || key === STORAGE_KEYS.missions) {
    useMissionsStore.getState().hydrate();
  }
  if (key === null || key === STORAGE_KEYS.rewards) {
    useRewardStore.getState().hydrate();
  }
  syncDeveloperBBridge();
}

export function registerDeveloperBStorageListener(): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    handleStorageSyncEvent(event.key);
  };
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
  };
}

export function useDeveloperBHydration(): void {
  useEffect(() => {
    hydrateDeveloperBStores();
    return registerDeveloperBStorageListener();
  }, []);
}

ensureDeveloperBSubscriptions();
