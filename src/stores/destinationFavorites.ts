import { create } from 'zustand';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type { DestinationId } from '../types';
import { isDestinationId } from '../utils';
import { useHeaderBridge } from './bridge';

export interface FavoriteMutationResult {
  ok: boolean;
  isFavorite: boolean;
  error?: StorageErrorCode;
}

export interface DestinationFavoritesState {
  favoriteIds: DestinationId[];
  hydrated: boolean;
  lastWriteError: StorageErrorCode | null;
  hydrate: () => DestinationId[];
  isFavorite: (id: DestinationId) => boolean;
  addFavorite: (id: DestinationId) => FavoriteMutationResult;
  removeFavorite: (id: DestinationId) => FavoriteMutationResult;
  toggleFavorite: (id: DestinationId) => FavoriteMutationResult;
  clearFavorites: () => FavoriteMutationResult;
}

function sanitizeDestinationIdList(value: unknown): DestinationId[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<DestinationId>();
  const result: DestinationId[] = [];
  for (const item of value) {
    if (isDestinationId(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function isDestinationIdArray(value: unknown): value is DestinationId[] {
  return Array.isArray(value) && value.every((item) => isDestinationId(item));
}

function syncBridgeCount(count: number): void {
  useHeaderBridge.getState().syncDeveloperASummary({
    destinationFavoritesCount: count,
  });
}

export const useDestinationFavoritesStore = create<DestinationFavoritesState>((set, get) => ({
  favoriteIds: [],
  hydrated: false,
  lastWriteError: null,

  hydrate: () => {
    const read = readStorageSafe<DestinationId[]>(STORAGE_KEYS.favorites, {
      fallback: [],
      validate: isDestinationIdArray,
    });
    const cleanIds = sanitizeDestinationIdList(read.value);
    set({
      favoriteIds: cleanIds,
      hydrated: true,
      lastWriteError: read.ok ? null : (read.error ?? null),
    });
    syncBridgeCount(cleanIds.length);
    return cleanIds;
  },

  isFavorite: (id) => get().favoriteIds.includes(id),

  addFavorite: (id) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    const current = get().favoriteIds;
    if (current.includes(id)) {
      return { ok: true, isFavorite: true };
    }
    const next = [...current, id];
    const writeResult = writeStorageSafe(STORAGE_KEYS.favorites, next);
    if (!writeResult.ok) {
      set({ lastWriteError: writeResult.error ?? 'write-failed' });
      return {
        ok: false,
        isFavorite: false,
        error: writeResult.error ?? 'write-failed',
      };
    }
    set({ favoriteIds: next, hydrated: true, lastWriteError: null });
    syncBridgeCount(next.length);
    return { ok: true, isFavorite: true };
  },

  removeFavorite: (id) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    const current = get().favoriteIds;
    if (!current.includes(id)) {
      return { ok: true, isFavorite: false };
    }
    const next = current.filter((item) => item !== id);
    const writeResult = writeStorageSafe(STORAGE_KEYS.favorites, next);
    if (!writeResult.ok) {
      set({ lastWriteError: writeResult.error ?? 'write-failed' });
      return {
        ok: false,
        isFavorite: true,
        error: writeResult.error ?? 'write-failed',
      };
    }
    set({ favoriteIds: next, hydrated: true, lastWriteError: null });
    syncBridgeCount(next.length);
    return { ok: true, isFavorite: false };
  },

  toggleFavorite: (id) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    return get().favoriteIds.includes(id) ? get().removeFavorite(id) : get().addFavorite(id);
  },

  clearFavorites: () => {
    const current = get().favoriteIds;
    if (current.length === 0) {
      return { ok: true, isFavorite: false };
    }
    const writeResult = writeStorageSafe<DestinationId[]>(STORAGE_KEYS.favorites, []);
    if (!writeResult.ok) {
      set({ lastWriteError: writeResult.error ?? 'write-failed' });
      return {
        ok: false,
        isFavorite: current.length > 0,
        error: writeResult.error ?? 'write-failed',
      };
    }
    set({ favoriteIds: [], hydrated: true, lastWriteError: null });
    syncBridgeCount(0);
    return { ok: true, isFavorite: false };
  },
}));

/** Subscribes to cross-tab LocalStorage updates on `bavi:v1:favorites`. */
export function subscribeDestinationFavoritesStorage(): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEYS.favorites) {
      useDestinationFavoritesStore.getState().hydrate();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

/** Resets store memory & Developer A bridge count cleanly (useful in unit tests). */
export function resetDestinationFavoritesStore(): void {
  useDestinationFavoritesStore.setState({
    favoriteIds: [],
    hydrated: false,
    lastWriteError: null,
  });
  useHeaderBridge.getState().resetDeveloperASummary();
}
