import { afterEach, describe, expect, it } from 'vitest';
import { ASSET_REGISTRY, getDestinationAssetSlot } from '../src/config/assets';
import { STAMP_REGISTRY } from '../src/constants';
import {
  calculateEntranceFeeSummary,
  EXPLORE_DESTINATION_BY_ID,
  EXPLORE_DESTINATIONS,
  filterDestinations,
  findDestinationBySlugOrId,
  getStampForDestination,
  normalizeVietnameseText,
} from '../src/data/destinations';
import { STORAGE_KEYS } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  resetDestinationFavoritesStore,
  useDestinationFavoritesStore,
} from '../src/stores/destinationFavorites';
import type { DestinationId } from '../src/types';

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

afterEach(() => {
  resetDestinationFavoritesStore();
  resetHeaderBridge();
  if (originalLocalStorageDescriptor) {
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

describe('Explore Ba Vì dataset & contracts', () => {
  it('defines all 20 canonical D01–D20 destinations with valid parent-child & service-group flags', () => {
    expect(EXPLORE_DESTINATIONS).toHaveLength(20);
    const ids = EXPLORE_DESTINATIONS.map((d) => d.id);
    const slugs = EXPLORE_DESTINATIONS.map((d) => d.slug);
    expect(new Set(ids).size).toBe(20);
    expect(new Set(slugs).size).toBe(20);

    for (const dest of EXPLORE_DESTINATIONS) {
      const slot = getDestinationAssetSlot(dest.id);
      expect(slot.id).toBe(`destination.${dest.id}`);
      expect(ASSET_REGISTRY[slot.id]).toBeDefined();

      if (dest.parent_id) {
        expect(EXPLORE_DESTINATION_BY_ID[dest.parent_id]).toBeDefined();
      }
    }

    // D02/D03/D04 belong to D01
    expect(EXPLORE_DESTINATION_BY_ID.D02.parent_id).toBe('D01');
    expect(EXPLORE_DESTINATION_BY_ID.D03.parent_id).toBe('D01');
    expect(EXPLORE_DESTINATION_BY_ID.D04.parent_id).toBe('D01');

    // D15–D20 are service groups without fabricated GPS coordinates
    const serviceIds: DestinationId[] = ['D15', 'D16', 'D17', 'D18', 'D19', 'D20'];
    for (const id of serviceIds) {
      const item = EXPLORE_DESTINATION_BY_ID[id];
      expect(item.kind).toBe('service-group');
      expect(item.requiresPartnerConfirmation).toBe(true);
      expect(item.latitude).toBeUndefined();
      expect(item.longitude).toBeUndefined();
    }

    // All 12 stamps map cleanly via STAMP_REGISTRY & destinationId
    expect(STAMP_REGISTRY).toHaveLength(12);
    for (const stamp of STAMP_REGISTRY) {
      const target = EXPLORE_DESTINATION_BY_ID[stamp.destinationId as DestinationId];
      expect(target).toBeDefined();
      expect(getStampForDestination(target.id)?.id).toBe(stamp.id);
    }
  });

  it('prevents double-counting parent entrance fees across D01 and D02–D04', () => {
    const summary = calculateEntranceFeeSummary(['D01', 'D02', 'D03', 'D04']);
    expect(summary.effectiveEntranceIds).toEqual(['D01']);
    expect(summary.parentCoveredIds).toEqual(['D02', 'D03', 'D04']);
    expect(summary.estimatedEntranceTotal).toBe(60000);
    expect(summary.hasUnconfirmedEntranceFees).toBe(false);
  });

  it('supports accented and unaccented Vietnamese search and combined filters', () => {
    expect(normalizeVietnameseText('Đền Thượng — Bản Miền')).toBe('den thuong — ban mien');

    const queries = [
      ['Vườn quốc gia', 'D01'],
      ['vuon quoc gia', 'D01'],
      ['Đền Thượng', 'D10'],
      ['den thuong', 'D10'],
      ['dã quỳ', 'D03'],
      ['da quy', 'D03'],
      ['bản miền', 'D14'],
      ['ban mien', 'D14'],
    ] as const;

    for (const [q, expectedId] of queries) {
      const matches = filterDestinations(EXPLORE_DESTINATIONS, { query: q });
      expect(matches.some((m) => m.id === expectedId)).toBe(true);
    }

    const heritageStamps = filterDestinations(EXPLORE_DESTINATIONS, {
      category: 'heritage',
      stampOnly: true,
    });
    expect(heritageStamps.length).toBeGreaterThan(0);
    expect(heritageStamps.every((d) => d.category === 'heritage' && Boolean(d.stampId))).toBe(true);

    const noMatches = filterDestinations(EXPLORE_DESTINATIONS, {
      query: 'khong-ton-tai-xyz',
    });
    expect(noMatches).toEqual([]);
  });

  it('resolves valid destination slugs/IDs and returns undefined for unknown routes', () => {
    expect(findDestinationBySlugOrId('vuon-quoc-gia-ba-vi')?.id).toBe('D01');
    expect(findDestinationBySlugOrId('D01')?.slug).toBe('vuon-quoc-gia-ba-vi');
    expect(findDestinationBySlugOrId('d14')?.name).toBe('Bản Miền');
    expect(findDestinationBySlugOrId('khong-ton-tai')).toBeUndefined();
    expect(findDestinationBySlugOrId('')).toBeUndefined();
  });
});

describe('useDestinationFavoritesStore & Header Bridge sync', () => {
  it('adds, prevents duplicates, removes, persists across reloads, and preserves Dev B favorites', () => {
    const rawStore = installMockStorage();
    useHeaderBridge.getState().syncDeveloperBSummary({ productFavoritesCount: 3 });

    const store = useDestinationFavoritesStore.getState();
    store.hydrate();

    expect(store.addFavorite('D01')).toEqual({ ok: true, isFavorite: true });
    expect(store.addFavorite('D01')).toEqual({ ok: true, isFavorite: true }); // no duplicate
    expect(store.addFavorite('D13')).toEqual({ ok: true, isFavorite: true });

    expect(useDestinationFavoritesStore.getState().favoriteIds).toEqual(['D01', 'D13']);
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(2);
    expect(useHeaderBridge.getState().productFavoritesCount).toBe(3);
    expect(useHeaderBridge.getState().favoritesCount).toBe(5);

    // Simulate page reload by resetting in-memory store and re-hydrating from rawStore
    useDestinationFavoritesStore.setState({ favoriteIds: [], hydrated: false });
    const rehydrated = useDestinationFavoritesStore.getState().hydrate();
    expect(rehydrated).toEqual(['D01', 'D13']);
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(2);

    // Toggle removes D01
    expect(useDestinationFavoritesStore.getState().toggleFavorite('D01')).toEqual({
      ok: true,
      isFavorite: false,
    });
    expect(useDestinationFavoritesStore.getState().favoriteIds).toEqual(['D13']);
    expect(useHeaderBridge.getState().favoritesCount).toBe(4);
    expect(rawStore.has(STORAGE_KEYS.favorites)).toBe(true);
  });

  it('recovers from malformed LocalStorage JSON and rolls back safely on quota errors', () => {
    const rawStore = installMockStorage();
    rawStore.set(STORAGE_KEYS.favorites, '{bad-json');

    const recovered = useDestinationFavoritesStore.getState().hydrate();
    expect(recovered).toEqual([]);
    expect(useDestinationFavoritesStore.getState().lastWriteError).toBe('malformed-json');
    expect(rawStore.get(STORAGE_KEYS.favorites)).toBe('{bad-json');

    // Valid write first
    installMockStorage();
    useDestinationFavoritesStore.setState({ favoriteIds: [], hydrated: false, lastWriteError: null });
    useDestinationFavoritesStore.getState().hydrate();
    expect(useDestinationFavoritesStore.getState().addFavorite('D09').ok).toBe(true);

    // Subsequent write hits QuotaExceededError -> rolls back in-memory state cleanly
    const quotaError = Object.assign(new Error('QuotaExceededError'), { name: 'QuotaExceededError' });
    installMockStorage({ throwOnSet: quotaError });
    const failRes = useDestinationFavoritesStore.getState().addFavorite('D10');
    expect(failRes.ok).toBe(false);
    expect(failRes.error).toBe('quota-exceeded');
    expect(useDestinationFavoritesStore.getState().favoriteIds).toEqual(['D09']);
    expect(useHeaderBridge.getState().destinationFavoritesCount).toBe(1);
  });
});
