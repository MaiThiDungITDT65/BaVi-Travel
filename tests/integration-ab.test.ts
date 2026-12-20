import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JOURNEY_SCORE_WEIGHTS } from '../src/constants';
import { ITINERARY_BY_ID } from '../src/data/itineraries';
import { PRODUCTS_CATALOG } from '../src/data/productsData';
import {
  createInitialJourneyPreferences,
  estimateJourneyCost,
  scoreTemplate,
} from '../src/features/journey/engine';
import {
  selectVisitedDestinationIdsForJourney,
  useHeaderBridge,
} from '../src/stores/bridge';
import { useDestinationFavoritesStore } from '../src/stores/destinationFavorites';
import {
  hydrateDeveloperBStores,
  registerDeveloperBStorageListener,
  syncDeveloperBBridge,
} from '../src/stores/syncDeveloperBBridge';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import { createDefaultRewardSnapshot, useRewardStore } from '../src/stores/useRewardStore';
import { createEmptyCart, useShopStore } from '../src/stores/useShopStore';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => {
      map.clear();
    },
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    get length() {
      return map.size;
    },
  } as Storage;
}

function resetInMemoryStores() {
  useProfileStore.setState({ profile: null, hydrated: false, lastStorageError: null });
  usePassportStore.setState({ passport: null, hydrated: false, lastStorageError: null });
  useRewardStore.setState({
    snapshot: createDefaultRewardSnapshot(),
    hydrated: false,
    lastStorageError: null,
  });
  useShopStore.setState({
    cart: createEmptyCart(),
    productFavorites: [],
    orders: [],
    hydrated: false,
    lastStorageError: null,
  });
  useDestinationFavoritesStore.setState({ favoriteIds: [], hydrated: false, lastWriteError: null });
  useHeaderBridge.getState().resetDeveloperASummary();
  useHeaderBridge.getState().resetDeveloperBSummary();
}

describe('Phase 08.2 — A/B Integration Staging (Header Bridge, Hydration & Journey Consent)', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    resetInMemoryStores();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('hydrates both Developer B and A counts into Header Bridge after simulated reload on a Route A page', () => {
    // 1. Seed persisted state via real Developer A & B store actions
    const prof = useProfileStore.getState().createProfile({
      displayName: 'Nguyễn Minh An',
      acceptedTerms: true,
    });
    expect(prof.ok).toBe(true);
    const profileId = prof.profile!.id;

    // P01 -> D01 (VQG Ba Vì), P10 -> D13 (Đồi chè Ba Trại)
    expect(usePassportStore.getState().checkInStamp({ profileId, stampId: 'P01' }).ok).toBe(true);
    expect(usePassportStore.getState().checkInStamp({ profileId, stampId: 'P10' }).ok).toBe(true);

    const firstInStock = PRODUCTS_CATALOG.find((p) => p.stock > 0)!;
    expect(useShopStore.getState().addToCart(firstInStock.id, 2).ok).toBe(true);
    expect(useShopStore.getState().toggleProductFavorite(firstInStock.id).ok).toBe(true);

    expect(useDestinationFavoritesStore.getState().addFavorite('D01').ok).toBe(true);
    expect(useDestinationFavoritesStore.getState().addFavorite('D05').ok).toBe(true);

    const expectedCoins = useHeaderBridge.getState().greenCoins;
    expect(expectedCoins).toBeGreaterThan(0);

    // 2. Simulate full browser reload on Route A (wipe in-memory Zustand state, keep LocalStorage)
    resetInMemoryStores();
    expect(useHeaderBridge.getState().greenCoins).toBe(0);
    expect(useHeaderBridge.getState().stampCount).toBe(0);
    expect(useHeaderBridge.getState().favoritesCount).toBe(0);

    // 3. AppLayout mounts useDeveloperBHydration() -> hydrateDeveloperBStores({ force: true })
    hydrateDeveloperBStores({ force: true });
    useDestinationFavoritesStore.getState().hydrate();

    const bridge = useHeaderBridge.getState();
    expect(bridge.profileId).toBe(profileId);
    expect(bridge.stampCount).toBe(2);
    expect(bridge.greenCoins).toBe(expectedCoins);
    expect(bridge.cartCount).toBe(2);
    expect(bridge.productFavoritesCount).toBe(1);
    expect(bridge.destinationFavoritesCount).toBe(2);
    expect(bridge.favoritesCount).toBe(3);
  });

  it('connects hydrated Passport visitedDestinationIds to Journey scoring strictly behind consent gate', () => {
    const prof = useProfileStore.getState().createProfile({
      displayName: 'Trần Bảo Châu',
      acceptedTerms: true,
    });
    const profileId = prof.profile!.id;
    usePassportStore.getState().checkInStamp({ profileId, stampId: 'P01' }); // D01
    usePassportStore.getState().checkInStamp({ profileId, stampId: 'P10' }); // D13

    resetInMemoryStores();
    hydrateDeveloperBStores({ force: true });

    // Without consent: bridge returns empty frozen list and Journey awards full 5/5 (no penalty)
    expect(selectVisitedDestinationIdsForJourney(useHeaderBridge.getState(), false)).toEqual([]);
    const prefsNoConsent = {
      ...createInitialJourneyPreferences(),
      companion: 'friends',
      adults: 4,
      duration: 'one-day' as const,
      usePassportHistoryConsent: false,
    };
    const est = estimateJourneyCost(ITINERARY_BY_ID.BV03, prefsNoConsent);
    const noConsentScore = scoreTemplate(ITINERARY_BY_ID.BV03, prefsNoConsent, est, {
      passportVisitedIds: selectVisitedDestinationIdsForJourney(useHeaderBridge.getState(), false),
    });
    expect(noConsentScore.breakdown.newExperiences).toBe(JOURNEY_SCORE_WEIGHTS.newExperiences);

    // With consent: bridge exposes ['D01', 'D13'] and Journey adjusts newExperiences score cleanly
    const visitedWithConsent = selectVisitedDestinationIdsForJourney(useHeaderBridge.getState(), true);
    expect(visitedWithConsent).toContain('D01');
    expect(visitedWithConsent).toContain('D13');
    const consentedScore = scoreTemplate(
      ITINERARY_BY_ID.BV03,
      { ...prefsNoConsent, usePassportHistoryConsent: true, revisitPreference: 'prefer-new' },
      est,
      { passportVisitedIds: visitedWithConsent },
    );
    expect(consentedScore.breakdown.newExperiences).toBeLessThan(JOURNEY_SCORE_WEIGHTS.newExperiences);
  });

  it('keeps hydration idempotent and attaches only one storage listener across AppLayout + B routes', () => {
    const prof = useProfileStore.getState().createProfile({
      displayName: 'Lê Hoàng Nam',
      acceptedTerms: true,
    });
    usePassportStore.getState().checkInStamp({ profileId: prof.profile!.id, stampId: 'P01' });

    const txCountBefore = useRewardStore.getState().snapshot.ledger.transactions.length;
    const coinsBefore = useHeaderBridge.getState().greenCoins;

    // Repeated hydration calls must NOT duplicate transactions or reset in-memory state
    hydrateDeveloperBStores();
    hydrateDeveloperBStores();
    syncDeveloperBBridge();

    expect(useRewardStore.getState().snapshot.ledger.transactions).toHaveLength(txCountBefore);
    expect(useHeaderBridge.getState().greenCoins).toBe(coinsBefore);
    expect(useHeaderBridge.getState().stampCount).toBe(1);

    // Reference-counted window storage listener attaches once and detaches only when all release
    const addSpy = vi.fn();
    const removeSpy = vi.fn();
    vi.stubGlobal('window', { addEventListener: addSpy, removeEventListener: removeSpy });

    const releaseApp = registerDeveloperBStorageListener();
    const releaseRouteB = registerDeveloperBStorageListener();
    expect(addSpy).toHaveBeenCalledTimes(1);

    releaseRouteB();
    expect(removeSpy).toHaveBeenCalledTimes(0);

    releaseRouteB(); // double release must be safe no-op
    expect(removeSpy).toHaveBeenCalledTimes(0);

    releaseApp();
    expect(removeSpy).toHaveBeenCalledTimes(1);
  });

  it('preserves shop cart/favorites and Developer A favorites when resetting demo profile', () => {
    const prof = useProfileStore.getState().createProfile({
      displayName: 'Khách Demo Reset',
      acceptedTerms: true,
    });
    const profileId = prof.profile!.id;
    usePassportStore.getState().checkInStamp({ profileId, stampId: 'P01' });

    const firstInStock = PRODUCTS_CATALOG.find((p) => p.stock > 0)!;
    useShopStore.getState().addToCart(firstInStock.id, 1);
    useShopStore.getState().toggleProductFavorite(firstInStock.id);
    useDestinationFavoritesStore.getState().addFavorite('D01');

    expect(useHeaderBridge.getState().favoritesCount).toBe(2);
    expect(useHeaderBridge.getState().cartCount).toBe(1);

    useProfileStore.getState().resetDemoProfile();

    const bridge = useHeaderBridge.getState();
    expect(bridge.profileId).toBeNull();
    expect(bridge.stampCount).toBe(0);
    expect(bridge.greenCoins).toBe(0);
    expect(bridge.destinationFavoritesCount).toBe(1);
    expect(bridge.productFavoritesCount).toBe(1);
    expect(bridge.cartCount).toBe(1);
    expect(bridge.favoritesCount).toBe(2);
  });
});
