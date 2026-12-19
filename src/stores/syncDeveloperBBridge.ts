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
import { calculateCartSummary, useShopStore } from './useShopStore';

let subscriptionsRegistered = false;
let storageListenerRefCount = 0;
let activeStorageListener: ((event: StorageEvent) => void) | null = null;

export function syncDeveloperBBridge(): void {
  const profile = useProfileStore.getState().profile;
  const passport = usePassportStore.getState().passport;
  const snapshot = useRewardStore.getState().snapshot;
  const shop = useShopStore.getState();
  const cartSummary = calculateCartSummary(shop.cart);
  const productFavoritesCount = shop.productFavorites.length;
  const bridge = useHeaderBridge.getState();

  if (!profile) {
    bridge.syncDeveloperBSummary({
      profileId: null,
      cartCount: cartSummary.itemCount,
      productFavoritesCount,
    });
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
    cartCount: cartSummary.itemCount,
    productFavoritesCount,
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
  useShopStore.subscribe(() => {
    syncDeveloperBBridge();
  });
}

export interface HydrateDeveloperBOptions {
  /** Force re-reading all Developer B stores from LocalStorage (e.g., cross-tab sync or tests). */
  force?: boolean;
}

export function hydrateDeveloperBStores(options: HydrateDeveloperBOptions = {}): void {
  ensureDeveloperBSubscriptions();
  const force = options.force === true;
  if (force || !useProfileStore.getState().hydrated) useProfileStore.getState().hydrate();
  if (force || !usePassportStore.getState().hydrated) usePassportStore.getState().hydrate();
  if (force || !useGamesStore.getState().hydrated) useGamesStore.getState().hydrate();
  if (force || !useMissionsStore.getState().hydrated) useMissionsStore.getState().hydrate();
  if (force || !useRewardStore.getState().hydrated) useRewardStore.getState().hydrate();
  if (force || !useShopStore.getState().hydrated) useShopStore.getState().hydrate();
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
  if (
    key === null ||
    key === STORAGE_KEYS.cart ||
    key === STORAGE_KEYS.productFavorites ||
    key === STORAGE_KEYS.orders
  ) {
    useShopStore.getState().hydrate();
  }
  syncDeveloperBBridge();
}

export function registerDeveloperBStorageListener(): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => {};
  }
  storageListenerRefCount += 1;
  if (!activeStorageListener) {
    activeStorageListener = (event: StorageEvent) => {
      handleStorageSyncEvent(event.key);
    };
    window.addEventListener('storage', activeStorageListener);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    storageListenerRefCount = Math.max(0, storageListenerRefCount - 1);
    if (storageListenerRefCount === 0 && activeStorageListener) {
      window.removeEventListener('storage', activeStorageListener);
      activeStorageListener = null;
    }
  };
}

export function useDeveloperBHydration(): void {
  useEffect(() => {
    hydrateDeveloperBStores();
    return registerDeveloperBStorageListener();
  }, []);
}

ensureDeveloperBSubscriptions();
