export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  profile: 'bavi:v1:profile',
  favorites: 'bavi:v1:favorites',
  journeys: 'bavi:v1:journeys',
  passport: 'bavi:v1:passport',
  rewards: 'bavi:v1:rewards',
  games: 'bavi:v1:games',
  missions: 'bavi:v1:missions',
  cart: 'bavi:v1:cart',
  orders: 'bavi:v1:orders',
  productFavorites: 'bavi:v1:product-favorites',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export type StorageErrorCode =
  | 'unavailable'
  | 'malformed-json'
  | 'validation-failed'
  | 'migration-failed'
  | 'unsupported-version'
  | 'quota-exceeded'
  | 'write-failed';

export interface StorageEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export type StorageMigrationFn = (previousData: unknown) => unknown;

export interface StorageReadOptions<T> {
  fallback: T;
  validate: (value: unknown) => value is T;
  targetVersion?: number;
  /** Map keyed by target version (e.g. `{ 1: (v0) => migrateToV1(v0) }`). */
  migrations?: Record<number, StorageMigrationFn>;
}

export interface StorageReadResult<T> {
  ok: boolean;
  value: T;
  error?: StorageErrorCode;
  migrated: boolean;
  source: 'storage' | 'fallback';
}

export interface StorageWriteOptions {
  version?: number;
  /** Set `false` only if a legacy unversioned payload is intentionally needed. */
  envelope?: boolean;
}

export interface StorageWriteResult {
  ok: boolean;
  error?: StorageErrorCode;
}

function getBrowserStorage(): Storage | null {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }
    const storage = globalThis.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function'
    ) {
      return null;
    }
    return storage;
  } catch {
    return null;
  }
}

export function isStorageAvailable(): boolean {
  const storage = getBrowserStorage();
  if (!storage) return false;
  const probeKey = 'bavi:v1:__probe__';
  try {
    storage.setItem(probeKey, '1');
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(probeKey);
    }
    return true;
  } catch {
    return false;
  }
}

function isStorageEnvelope(value: unknown): value is StorageEnvelope<unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.version === 'number' &&
    Number.isInteger(candidate.version) &&
    candidate.version >= 1 &&
    'data' in candidate
  );
}

function isQuotaExceededError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const candidate = err as { name?: unknown; code?: unknown };
  return (
    candidate.name === 'QuotaExceededError' ||
    candidate.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    candidate.code === 22 ||
    candidate.code === 1014
  );
}

/**
 * Safe typed reader supporting unversioned legacy values, versioned `StorageEnvelope<T>`,
 * forward schema migrations, malformed JSON protection, and unavailable-storage fallback.
 * Never deletes or overwrites stored data on read errors.
 */
export function readStorageSafe<T>(
  key: StorageKey,
  options: StorageReadOptions<T>,
): StorageReadResult<T> {
  const { fallback, validate, targetVersion = STORAGE_SCHEMA_VERSION, migrations } = options;
  const storage = getBrowserStorage();

  if (!storage) {
    return { ok: false, value: fallback, error: 'unavailable', migrated: false, source: 'fallback' };
  }

  let raw: string | null = null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { ok: false, value: fallback, error: 'unavailable', migrated: false, source: 'fallback' };
  }

  if (raw === null) {
    return { ok: true, value: fallback, migrated: false, source: 'fallback' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, value: fallback, error: 'malformed-json', migrated: false, source: 'fallback' };
  }

  let currentVersion = 0;
  let payload: unknown = parsed;
  if (isStorageEnvelope(parsed)) {
    currentVersion = parsed.version;
    payload = parsed.data;
  }

  if (currentVersion > targetVersion) {
    return {
      ok: false,
      value: fallback,
      error: 'unsupported-version',
      migrated: false,
      source: 'fallback',
    };
  }

  let migrated = false;
  if (currentVersion < targetVersion) {
    if (currentVersion >= 1) {
      if (!migrations) {
        return {
          ok: false,
          value: fallback,
          error: 'migration-failed',
          migrated: false,
          source: 'fallback',
        };
      }
      try {
        for (let v = currentVersion + 1; v <= targetVersion; v += 1) {
          const migrateStep = migrations[v];
          if (typeof migrateStep !== 'function') {
            return {
              ok: false,
              value: fallback,
              error: 'migration-failed',
              migrated: false,
              source: 'fallback',
            };
          }
          payload = migrateStep(payload);
          migrated = true;
        }
      } catch {
        return {
          ok: false,
          value: fallback,
          error: 'migration-failed',
          migrated: false,
          source: 'fallback',
        };
      }
    } else if (migrations) {
      try {
        for (let v = 1; v <= targetVersion; v += 1) {
          const migrateStep = migrations[v];
          if (migrateStep) {
            payload = migrateStep(payload);
            migrated = true;
          }
        }
      } catch {
        return {
          ok: false,
          value: fallback,
          error: 'migration-failed',
          migrated: false,
          source: 'fallback',
        };
      }
    }
  }

  if (!validate(payload)) {
    return {
      ok: false,
      value: fallback,
      error: 'validation-failed',
      migrated: false,
      source: 'fallback',
    };
  }

  return { ok: true, value: payload, migrated, source: 'storage' };
}

/**
 * Safe typed writer that distinguishes `unavailable`, `quota-exceeded`, and generic write errors.
 * Never clears unrelated LocalStorage entries.
 */
export function writeStorageSafe<T>(
  key: StorageKey,
  value: T,
  options: StorageWriteOptions = {},
): StorageWriteResult {
  const { version = STORAGE_SCHEMA_VERSION, envelope = true } = options;
  const storage = getBrowserStorage();

  if (!storage) {
    return { ok: false, error: 'unavailable' };
  }

  try {
    const payload: unknown = envelope
      ? ({
          version,
          updatedAt: new Date().toISOString(),
          data: value,
        } satisfies StorageEnvelope<T>)
      : value;
    storage.setItem(key, JSON.stringify(payload));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: isQuotaExceededError(err) ? 'quota-exceeded' : 'write-failed',
    };
  }
}

/**
 * Validates and persists a coupled business snapshot (such as `CanonicalRewardSnapshot`
 * containing ledger + claimedEventKeys + luckyTree + userVouchers) as a single storage write.
 *
 * Limitations:
 * - Prevents partial multi-key writes within a single browser tab.
 * - Does NOT provide cross-tab locking or anti-cheat guarantees against concurrent
 *   multi-tab read-modify-write races (LocalStorage is last-write-wins across tabs).
 * - Developer B stores should subscribe to `window.addEventListener('storage', ...)`
 *   to rehydrate when another tab updates `STORAGE_KEYS.rewards`.
 */
export function writeAtomicSnapshot<T>(
  key: StorageKey,
  snapshot: T,
  validate: (value: unknown) => value is T,
  options: StorageWriteOptions = {},
): StorageWriteResult {
  if (!validate(snapshot)) {
    return { ok: false, error: 'validation-failed' };
  }
  return writeStorageSafe(key, snapshot, options);
}

/** Backward-compatible read helper preserved for Foundation & module callers. */
export function readStorage<T>(
  key: StorageKey,
  fallback: T,
  validate: (value: unknown) => value is T,
): T {
  return readStorageSafe(key, { fallback, validate }).value;
}

/** Backward-compatible write helper preserved for Foundation & module callers. */
export function writeStorage<T>(key: StorageKey, value: T): boolean {
  return writeStorageSafe(key, value).ok;
}
