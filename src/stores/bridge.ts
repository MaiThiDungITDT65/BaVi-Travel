import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import type { DestinationId } from '../types';

const EMPTY_DESTINATION_IDS: readonly DestinationId[] = Object.freeze([]);

function clampNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

/**
 * Derived UI adapter connecting canonical Developer A & Developer B stores to
 * shared layout chrome (Header, Navigation, Search/Favorites summary) and
 * cross-module read gates.
 *
 * IMPORTANT:
 * - Never treat this store as a persistent source of truth.
 * - Never persist a duplicate balance, cart count, stamp count, or favorites list.
 */
export interface DeveloperBSummaryUpdate {
  profileId?: string | null;
  displayName?: string | null;
  passportCode?: string | null;
  passportLevelTitle?: string | null;
  stampCount?: number;
  visitedDestinationIds?: DestinationId[];
  greenCoins?: number;
  availableLuckyTurns?: number;
  activeVoucherCount?: number;
  cartCount?: number;
  productFavoritesCount?: number;
}

export interface DeveloperASummaryUpdate {
  destinationFavoritesCount?: number;
}

export interface HeaderBridgeState {
  // Canonical derived summary — Developer B owns
  profileId: string | null;
  displayName: string | null;
  passportCode: string | null;
  passportLevelTitle: string | null;
  stampCount: number;
  visitedDestinationIds: DestinationId[];
  greenCoins: number;
  availableLuckyTurns: number;
  activeVoucherCount: number;
  cartCount: number;
  productFavoritesCount: number;

  // Canonical derived summary — Developer A owns
  destinationFavoritesCount: number;

  // Derived aggregate used by Header badge
  favoritesCount: number;

  // Integration actions
  syncDeveloperBSummary: (patch: DeveloperBSummaryUpdate) => void;
  syncDeveloperASummary: (patch: DeveloperASummaryUpdate) => void;
  resetDeveloperBSummary: () => void;
  resetDeveloperASummary: () => void;
  /** Legacy compatibility helper preserved for existing layout & callers. */
  sync: (
    patch: Partial<Pick<HeaderBridgeState, 'displayName' | 'cartCount' | 'greenCoins' | 'favoritesCount'>>,
  ) => void;
  reset: () => void;
}

const DEFAULT_DEVELOPER_B_PROFILE_FIELDS = {
  displayName: null as string | null,
  passportCode: null as string | null,
  passportLevelTitle: null as string | null,
  stampCount: 0,
  visitedDestinationIds: [] as DestinationId[],
  greenCoins: 0,
  availableLuckyTurns: 0,
  activeVoucherCount: 0,
};

export const DEFAULT_HEADER_BRIDGE_STATE = {
  profileId: null as string | null,
  ...DEFAULT_DEVELOPER_B_PROFILE_FIELDS,
  cartCount: 0,
  productFavoritesCount: 0,
  destinationFavoritesCount: 0,
  favoritesCount: 0,
};

export const useHeaderBridge = create<HeaderBridgeState>((set) => ({
  ...DEFAULT_HEADER_BRIDGE_STATE,

  syncDeveloperBSummary: (patch) =>
    set((state) => {
      const isProfileChanged =
        patch.profileId !== undefined && patch.profileId !== state.profileId;
      const baseReset = isProfileChanged
        ? { ...DEFAULT_DEVELOPER_B_PROFILE_FIELDS, visitedDestinationIds: [] as DestinationId[] }
        : {};
      const sanitized: DeveloperBSummaryUpdate = {
        ...baseReset,
        ...patch,
      };
      if (sanitized.visitedDestinationIds !== undefined) {
        sanitized.visitedDestinationIds = [...sanitized.visitedDestinationIds];
      }
      if (sanitized.stampCount !== undefined) {
        sanitized.stampCount = clampNonNegative(sanitized.stampCount);
      }
      if (sanitized.greenCoins !== undefined) {
        sanitized.greenCoins = clampNonNegative(sanitized.greenCoins);
      }
      if (sanitized.availableLuckyTurns !== undefined) {
        sanitized.availableLuckyTurns = clampNonNegative(sanitized.availableLuckyTurns);
      }
      if (sanitized.activeVoucherCount !== undefined) {
        sanitized.activeVoucherCount = clampNonNegative(sanitized.activeVoucherCount);
      }
      if (sanitized.cartCount !== undefined) {
        sanitized.cartCount = clampNonNegative(sanitized.cartCount);
      }
      if (sanitized.productFavoritesCount !== undefined) {
        sanitized.productFavoritesCount = clampNonNegative(sanitized.productFavoritesCount);
      }

      const nextProductFavoritesCount =
        sanitized.productFavoritesCount ?? state.productFavoritesCount;

      return {
        ...sanitized,
        favoritesCount: state.destinationFavoritesCount + nextProductFavoritesCount,
      };
    }),

  syncDeveloperASummary: (patch) =>
    set((state) => {
      const sanitized: DeveloperASummaryUpdate = { ...patch };
      if (sanitized.destinationFavoritesCount !== undefined) {
        sanitized.destinationFavoritesCount = clampNonNegative(
          sanitized.destinationFavoritesCount,
        );
      }
      const nextDestinationFavoritesCount =
        sanitized.destinationFavoritesCount ?? state.destinationFavoritesCount;
      return {
        ...sanitized,
        favoritesCount: nextDestinationFavoritesCount + state.productFavoritesCount,
      };
    }),

  resetDeveloperBSummary: () =>
    set((state) => ({
      profileId: null,
      ...DEFAULT_DEVELOPER_B_PROFILE_FIELDS,
      visitedDestinationIds: [],
      cartCount: 0,
      productFavoritesCount: 0,
      favoritesCount: state.destinationFavoritesCount,
    })),

  resetDeveloperASummary: () =>
    set((state) => ({
      destinationFavoritesCount: 0,
      favoritesCount: state.productFavoritesCount,
    })),

  sync: (patch) => set((state) => ({ ...state, ...patch })),

  reset: () =>
    set({
      ...DEFAULT_HEADER_BRIDGE_STATE,
      visitedDestinationIds: [],
    }),
}));

/* --------------------------------------------------------------------------
   Selectors & Cross-Module Integration Helpers
   -------------------------------------------------------------------------- */
export const selectCartCount = (state: HeaderBridgeState) => state.cartCount;
export const selectFavoritesCount = (state: HeaderBridgeState) => state.favoritesCount;
export const selectGreenCoins = (state: HeaderBridgeState) => state.greenCoins;
export const selectStampCount = (state: HeaderBridgeState) => state.stampCount;
export const selectDisplayName = (state: HeaderBridgeState) => state.displayName;

/**
 * Pure selector returning a new object reference.
 * In React components, prefer `useHeaderCounts()` (or wrap with `useShallow`)
 * to prevent infinite re-render loops in Zustand v5 + React 19.
 */
export function selectHeaderCounts(state: HeaderBridgeState) {
  return {
    cartCount: state.cartCount,
    favoritesCount: state.favoritesCount,
    greenCoins: state.greenCoins,
    stampCount: state.stampCount,
  };
}

/**
 * Pure selector returning a new object reference.
 * In React components, prefer `usePassportSummary()` (or wrap with `useShallow`)
 * to prevent infinite re-render loops in Zustand v5 + React 19.
 */
export function selectPassportSummary(state: HeaderBridgeState) {
  return {
    profileId: state.profileId,
    displayName: state.displayName,
    passportCode: state.passportCode,
    passportLevelTitle: state.passportLevelTitle,
    stampCount: state.stampCount,
    greenCoins: state.greenCoins,
    availableLuckyTurns: state.availableLuckyTurns,
    activeVoucherCount: state.activeVoucherCount,
  };
}

/** React-safe Zustand v5 hook returning header badge counts with shallow equality. */
export function useHeaderCounts() {
  return useHeaderBridge(useShallow(selectHeaderCounts));
}

/** React-safe Zustand v5 hook returning passport summary fields with shallow equality. */
export function usePassportSummary() {
  return useHeaderBridge(useShallow(selectPassportSummary));
}

/**
 * Per Hanh-trinh-Ba-Vi.docx: passport check-in history may only be used to
 * personalize Journey recommendations when the user explicitly consents.
 * Returns a frozen constant empty array when consent is false so selector identity stays stable.
 */
export function selectVisitedDestinationIdsForJourney(
  state: HeaderBridgeState,
  userConsented: boolean,
): readonly DestinationId[] {
  return userConsented ? state.visitedDestinationIds : EMPTY_DESTINATION_IDS;
}

export function resetHeaderBridge(): void {
  useHeaderBridge.getState().reset();
}
