import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_HEADER_BRIDGE_STATE,
  resetHeaderBridge,
  selectHeaderCounts,
  selectPassportSummary,
  selectVisitedDestinationIdsForJourney,
  useHeaderBridge,
} from '../src/stores/bridge';

describe('useHeaderBridge', () => {
  beforeEach(() => {
    resetHeaderBridge();
  });

  it('initializes with clean default derived state', () => {
    const state = useHeaderBridge.getState();
    expect(selectHeaderCounts(state)).toEqual({
      cartCount: 0,
      favoritesCount: 0,
      greenCoins: 0,
      stampCount: 0,
    });
    expect(state.displayName).toBe(DEFAULT_HEADER_BRIDGE_STATE.displayName);
    expect(state.visitedDestinationIds).toEqual([]);
  });

  it('aggregates Developer A & Developer B favorites counts without overwriting', () => {
    const bridge = useHeaderBridge.getState();
    bridge.syncDeveloperASummary({ destinationFavoritesCount: 3 });
    bridge.syncDeveloperBSummary({
      profileId: 'u-1',
      displayName: 'Đoàn Thuỳ Dương',
      passportCode: 'BV-000001',
      passportLevelTitle: 'Người khám phá',
      stampCount: 4,
      visitedDestinationIds: ['D01', 'D05', 'D10', 'D13'],
      greenCoins: 150,
      availableLuckyTurns: 2,
      activeVoucherCount: 3,
      cartCount: 2,
      productFavoritesCount: 5,
    });

    const next = useHeaderBridge.getState();
    expect(next.favoritesCount).toBe(8);
    expect(selectPassportSummary(next)).toEqual({
      profileId: 'u-1',
      displayName: 'Đoàn Thuỳ Dương',
      passportCode: 'BV-000001',
      passportLevelTitle: 'Người khám phá',
      stampCount: 4,
      greenCoins: 150,
      availableLuckyTurns: 2,
      activeVoucherCount: 3,
    });
    expect(selectHeaderCounts(next)).toEqual({
      cartCount: 2,
      favoritesCount: 8,
      greenCoins: 150,
      stampCount: 4,
    });
  });

  it('gates visitedDestinationIds behind explicit user consent for Journey planner', () => {
    useHeaderBridge.getState().syncDeveloperBSummary({
      visitedDestinationIds: ['D01', 'D13'],
    });

    const state = useHeaderBridge.getState();
    const deniedFirst = selectVisitedDestinationIdsForJourney(state, false);
    const deniedSecond = selectVisitedDestinationIdsForJourney(state, false);
    expect(deniedFirst).toEqual([]);
    expect(Object.is(deniedFirst, deniedSecond)).toBe(true);

    // Grant consent then revoke consent
    expect(selectVisitedDestinationIdsForJourney(state, true)).toEqual(['D01', 'D13']);
    const revoked = selectVisitedDestinationIdsForJourney(state, false);
    expect(revoked).toEqual([]);
    expect(Object.is(revoked, deniedFirst)).toBe(true);
  });

  it('supports partial updates, negative clamping, defensive copying, and profile switch/logout reset', () => {
    const bridge = useHeaderBridge.getState();
    const sourceVisited: Array<'D01' | 'D05'> = ['D01', 'D05'];

    // Scenario 1, 2, 3, 4, 5: Dev A + Dev B updates & negative clamping
    bridge.syncDeveloperASummary({ destinationFavoritesCount: 4 });
    bridge.syncDeveloperBSummary({
      profileId: 'u-1',
      displayName: 'Nguyễn Minh',
      passportCode: 'BV-000001',
      passportLevelTitle: 'Người khám phá',
      stampCount: 2,
      visitedDestinationIds: sourceVisited,
      greenCoins: 150,
      availableLuckyTurns: 3,
      activeVoucherCount: 1,
      cartCount: 2,
      productFavoritesCount: 5,
    });

    // External array mutation does not mutate store state
    sourceVisited.push('D01');
    expect(useHeaderBridge.getState().visitedDestinationIds).toEqual(['D01', 'D05']);

    // Scenario 3 & 4: partial Xu & cart update with negative clamping
    bridge.syncDeveloperBSummary({ greenCoins: 450, cartCount: -3 });
    const afterPartial = useHeaderBridge.getState();
    expect(afterPartial.greenCoins).toBe(450);
    expect(afterPartial.cartCount).toBe(0);
    expect(afterPartial.displayName).toBe('Nguyễn Minh');
    expect(afterPartial.destinationFavoritesCount).toBe(4);
    expect(afterPartial.favoritesCount).toBe(9);

    // Scenario 6: switching profileId clears prior profile's passport/reward fields while keeping Dev A favorites
    bridge.syncDeveloperBSummary({
      profileId: 'u-2',
      displayName: 'Trần Lan',
    });
    const switched = useHeaderBridge.getState();
    expect(switched.profileId).toBe('u-2');
    expect(switched.displayName).toBe('Trần Lan');
    expect(switched.passportCode).toBeNull();
    expect(switched.passportLevelTitle).toBeNull();
    expect(switched.stampCount).toBe(0);
    expect(switched.visitedDestinationIds).toEqual([]);
    expect(switched.greenCoins).toBe(0);
    expect(switched.availableLuckyTurns).toBe(0);
    expect(switched.activeVoucherCount).toBe(0);
    expect(switched.destinationFavoritesCount).toBe(4);

    // Logging out (profileId: null) also resets profile-scoped fields
    bridge.syncDeveloperBSummary({ profileId: null });
    expect(useHeaderBridge.getState().displayName).toBeNull();

    // Owner-scoped resets preserve the other developer's counts
    bridge.syncDeveloperASummary({ destinationFavoritesCount: 6 });
    bridge.syncDeveloperBSummary({ productFavoritesCount: 2, cartCount: 1 });
    bridge.resetDeveloperBSummary();
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(6);
    expect(useHeaderBridge.getState().favoritesCount).toBe(6);
    expect(useHeaderBridge.getState().cartCount).toBe(0);

    bridge.syncDeveloperBSummary({ productFavoritesCount: 2 });
    bridge.resetDeveloperASummary();
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(0);
    expect(useHeaderBridge.getState().productFavoritesCount).toBe(2);
    expect(useHeaderBridge.getState().favoritesCount).toBe(2);
  });
});
