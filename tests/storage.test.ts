import { afterEach, describe, expect, it } from 'vitest';
import {
  isStorageAvailable,
  readStorage,
  readStorageSafe,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  writeAtomicSnapshot,
  writeStorage,
  writeStorageSafe,
} from '../src/services/storage';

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
  if (originalLocalStorageDescriptor) {
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

describe('storage', () => {
  it('falls back safely when browser storage is unavailable', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: undefined,
    });

    expect(isStorageAvailable()).toBe(false);
    expect(readStorage(STORAGE_KEYS.favorites, [], Array.isArray)).toEqual([]);

    const readRes = readStorageSafe(STORAGE_KEYS.favorites, {
      fallback: [],
      validate: Array.isArray,
    });
    expect(readRes).toEqual({
      ok: false,
      value: [],
      error: 'unavailable',
      migrated: false,
      source: 'fallback',
    });

    const writeRes = writeStorageSafe(STORAGE_KEYS.favorites, ['D01']);
    expect(writeRes).toEqual({ ok: false, error: 'unavailable' });
  });

  it('uses versioned bavi:v1:* keys', () => {
    expect(Object.values(STORAGE_KEYS).every((k) => k.startsWith('bavi:v1:'))).toBe(true);
    expect(STORAGE_SCHEMA_VERSION).toBe(1);
  });

  it('writes and reads versioned envelope payloads cleanly', () => {
    const rawStore = installMockStorage();
    const isStringList = (v: unknown): v is string[] =>
      Array.isArray(v) && v.every((item) => typeof item === 'string');

    expect(writeStorage(STORAGE_KEYS.favorites, ['D01', 'D13'])).toBe(true);
    expect(isStorageAvailable()).toBe(true);
    expect(rawStore.has(STORAGE_KEYS.favorites)).toBe(true);

    const parsedRaw = JSON.parse(rawStore.get(STORAGE_KEYS.favorites) ?? '{}') as {
      version: number;
      data: string[];
    };
    expect(parsedRaw.version).toBe(1);
    expect(parsedRaw.data).toEqual(['D01', 'D13']);

    const readRes = readStorageSafe(STORAGE_KEYS.favorites, {
      fallback: [],
      validate: isStringList,
    });
    expect(readRes).toEqual({
      ok: true,
      value: ['D01', 'D13'],
      migrated: false,
      source: 'storage',
    });
  });

  it('preserves raw storage on malformed JSON or validation failure', () => {
    const rawStore = installMockStorage();
    rawStore.set(STORAGE_KEYS.profile, '{broken-json');

    const isProfile = (v: unknown): v is { id: string } =>
      typeof v === 'object' && v !== null && typeof (v as { id?: unknown }).id === 'string';

    const malformed = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: { id: 'fallback' },
      validate: isProfile,
    });
    expect(malformed).toEqual({
      ok: false,
      value: { id: 'fallback' },
      error: 'malformed-json',
      migrated: false,
      source: 'fallback',
    });
    expect(rawStore.get(STORAGE_KEYS.profile)).toBe('{broken-json');

    rawStore.set(STORAGE_KEYS.profile, JSON.stringify({ version: 1, data: { wrong: true } }));
    const invalid = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: { id: 'fallback' },
      validate: isProfile,
    });
    expect(invalid.ok).toBe(false);
    expect(invalid.error).toBe('validation-failed');
  });

  it('supports backward-compatible unversioned data and schema migration', () => {
    const rawStore = installMockStorage();
    rawStore.set(STORAGE_KEYS.favorites, JSON.stringify(['D01']));

    const isItemList = (v: unknown): v is Array<{ id: string }> =>
      Array.isArray(v) &&
      v.every((x) => typeof x === 'object' && x !== null && typeof (x as { id?: unknown }).id === 'string');

    const migrated = readStorageSafe(STORAGE_KEYS.favorites, {
      fallback: [] as Array<{ id: string }>,
      validate: isItemList,
      targetVersion: 1,
      migrations: {
        1: (prev) => (Array.isArray(prev) ? prev.map((id) => ({ id: String(id) })) : []),
      },
    });

    expect(migrated).toEqual({
      ok: true,
      value: [{ id: 'D01' }],
      migrated: true,
      source: 'storage',
    });
  });

  it('reports quota-exceeded cleanly without clearing other keys', () => {
    const quotaError = Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' });
    const rawStore = installMockStorage();
    rawStore.set(STORAGE_KEYS.profile, JSON.stringify({ id: 'keep-me' }));

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => rawStore.get(k) ?? null,
        setItem: () => {
          throw quotaError;
        },
        removeItem: (k: string) => rawStore.delete(k),
      },
    });

    const res = writeStorageSafe(STORAGE_KEYS.rewards, { balance: 100 });
    expect(res).toEqual({ ok: false, error: 'quota-exceeded' });
    expect(rawStore.get(STORAGE_KEYS.profile)).toBe(JSON.stringify({ id: 'keep-me' }));
  });

  it('validates coupled snapshots before writing via writeAtomicSnapshot', () => {
    const rawStore = installMockStorage();
    const validateSnapshot = (v: unknown): v is { balance: number } =>
      typeof v === 'object' &&
      v !== null &&
      typeof (v as { balance?: unknown }).balance === 'number' &&
      (v as { balance: number }).balance >= 0;

    const invalid = writeAtomicSnapshot(STORAGE_KEYS.rewards, { balance: -10 }, validateSnapshot);
    expect(invalid).toEqual({ ok: false, error: 'validation-failed' });
    expect(rawStore.has(STORAGE_KEYS.rewards)).toBe(false);

    const valid = writeAtomicSnapshot(STORAGE_KEYS.rewards, { balance: 450 }, validateSnapshot);
    expect(valid).toEqual({ ok: true });
    expect(rawStore.has(STORAGE_KEYS.rewards)).toBe(true);
  });

  it('returns unsupported-version when stored schema exceeds targetVersion without overwriting', () => {
    const rawStore = installMockStorage();
    const futureRaw = JSON.stringify({
      version: 2,
      updatedAt: '2026-12-16T00:00:00.000Z',
      data: { id: 'future-profile', newField: true },
    });
    rawStore.set(STORAGE_KEYS.profile, futureRaw);

    const isProfile = (v: unknown): v is { id: string } =>
      typeof v === 'object' && v !== null && typeof (v as { id?: unknown }).id === 'string';

    const res = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: { id: 'fallback' },
      validate: isProfile,
      targetVersion: 1,
    });

    expect(res).toEqual({
      ok: false,
      value: { id: 'fallback' },
      error: 'unsupported-version',
      migrated: false,
      source: 'fallback',
    });
    expect(rawStore.get(STORAGE_KEYS.profile)).toBe(futureRaw);
  });

  it('returns migration-failed when an intermediate migration step is missing or throws', () => {
    const rawStore = installMockStorage();
    const v1Raw = JSON.stringify({
      version: 1,
      updatedAt: '2026-12-16T00:00:00.000Z',
      data: { id: 'u1' },
    });
    rawStore.set(STORAGE_KEYS.profile, v1Raw);

    const isV3Profile = (v: unknown): v is { id: string; v3: boolean } =>
      typeof v === 'object' && v !== null && (v as { v3?: unknown }).v3 === true;

    const missingStep = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: { id: 'fallback', v3: false },
      validate: isV3Profile,
      targetVersion: 3,
      migrations: {
        // Missing step 2 between version 1 and 3
        3: (prev) => ({ ...(prev as Record<string, unknown>), v3: true }),
      },
    });

    expect(missingStep).toEqual({
      ok: false,
      value: { id: 'fallback', v3: false },
      error: 'migration-failed',
      migrated: false,
      source: 'fallback',
    });
    expect(rawStore.get(STORAGE_KEYS.profile)).toBe(v1Raw);

    const throwingStep = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: { id: 'fallback', v3: false },
      validate: isV3Profile,
      targetVersion: 2,
      migrations: {
        2: () => {
          throw new Error('corrupt migration input');
        },
      },
    });

    expect(throwingStep).toEqual({
      ok: false,
      value: { id: 'fallback', v3: false },
      error: 'migration-failed',
      migrated: false,
      source: 'fallback',
    });
    expect(rawStore.get(STORAGE_KEYS.profile)).toBe(v1Raw);
  });
});
