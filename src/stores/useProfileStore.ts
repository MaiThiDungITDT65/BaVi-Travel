import { create } from 'zustand';
import {
  readStorageSafe,
  STORAGE_KEYS,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type { UserProfile } from '../types';
import { useHeaderBridge } from './bridge';
import { useGamesStore } from './useGamesStore';
import { useMissionsStore } from './useMissionsStore';
import { usePassportStore } from './usePassportStore';
import { useRewardStore } from './useRewardStore';

export type LocalUserProfile = UserProfile & {
  demoEmail?: string;
};

export const MAX_AVATAR_DATA_URL_LENGTH = 80_000;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

export function isLocalUserProfile(value: unknown): value is LocalUserProfile {
  if (!isPlainObject(value)) return false;
  if (
    typeof value.id !== 'string' ||
    value.id.trim().length === 0 ||
    typeof value.displayName !== 'string' ||
    value.displayName.trim().length === 0 ||
    typeof value.createdAt !== 'string' ||
    value.createdAt.length === 0
  ) {
    return false;
  }

  if (
    !isOptionalString(value.passportCode) ||
    !isOptionalString(value.avatarUrl) ||
    !isOptionalString(value.province) ||
    !isOptionalString(value.birthDate) ||
    !isOptionalString(value.acceptedTermsAt) ||
    !isOptionalString(value.demoEmail)
  ) {
    return false;
  }

  if (typeof value.avatarUrl === 'string' && value.avatarUrl.length > MAX_AVATAR_DATA_URL_LENGTH) {
    return false;
  }

  if (
    value.interests !== undefined &&
    (!Array.isArray(value.interests) || !value.interests.every((i) => typeof i === 'string'))
  ) {
    return false;
  }

  return true;
}

function isNullableLocalUserProfile(value: unknown): value is LocalUserProfile | null {
  return value === null || isLocalUserProfile(value);
}

export interface CreateProfileInput {
  displayName: string;
  demoEmail?: string;
  avatarUrl?: string;
  province?: string;
  birthDate?: string;
  interests?: string[];
  acceptedTerms: boolean;
}

export interface UpdateProfilePatch {
  displayName?: string;
  demoEmail?: string | null;
  avatarUrl?: string | null;
  province?: string | null;
  birthDate?: string | null;
  interests?: string[];
}

export interface ProfileMutationResult {
  ok: boolean;
  profile?: LocalUserProfile;
  error?: StorageErrorCode | 'invalid-input' | 'avatar-too-large' | 'not-found';
  message?: string;
}

export interface ProfileStoreState {
  profile: LocalUserProfile | null;
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  createProfile: (input: CreateProfileInput) => ProfileMutationResult;
  updateProfile: (patch: UpdateProfilePatch) => ProfileMutationResult;
  resetDemoProfile: () => void;
  clearStorageError: () => void;
}

function cleanOptionalText(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export const useProfileStore = create<ProfileStoreState>((set, get) => ({
  profile: null,
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const res = readStorageSafe(STORAGE_KEYS.profile, {
      fallback: null,
      validate: isNullableLocalUserProfile,
    });
    set({
      profile: res.value,
      hydrated: true,
      lastStorageError: res.ok ? null : (res.error ?? 'unavailable'),
    });
  },

  createProfile: (input) => {
    const displayName = input.displayName.trim();
    if (!displayName) {
      return { ok: false, error: 'invalid-input', message: 'Vui lòng nhập tên hiển thị.' };
    }
    if (!input.acceptedTerms) {
      return {
        ok: false,
        error: 'invalid-input',
        message: 'Vui lòng đồng ý với thể lệ chương trình mô phỏng.',
      };
    }
    if (input.avatarUrl && input.avatarUrl.length > MAX_AVATAR_DATA_URL_LENGTH) {
      return {
        ok: false,
        error: 'avatar-too-large',
        message: 'Ảnh đại diện vượt quá giới hạn dung lượng lưu trữ cục bộ.',
      };
    }

    const nowIso = new Date().toISOString();
    const nextProfile: LocalUserProfile = {
      id: 'bavi-user-000001',
      displayName,
      createdAt: nowIso,
      passportCode: 'BV-000001',
      demoEmail: cleanOptionalText(input.demoEmail),
      avatarUrl: cleanOptionalText(input.avatarUrl),
      province: cleanOptionalText(input.province),
      birthDate: cleanOptionalText(input.birthDate),
      interests: input.interests?.map((s) => s.trim()).filter(Boolean),
      acceptedTermsAt: nowIso,
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.profile, nextProfile);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return {
        ok: false,
        error: writeRes.error ?? 'write-failed',
        message:
          writeRes.error === 'quota-exceeded'
            ? 'Bộ nhớ trình duyệt đã đầy, không thể lưu hồ sơ.'
            : 'Không thể lưu hồ sơ vào LocalStorage.',
      };
    }

    set({ profile: nextProfile, hydrated: true, lastStorageError: null });
    useRewardStore.getState().claimProfileInitBonus(nextProfile.id);
    return { ok: true, profile: nextProfile };
  },

  updateProfile: (patch) => {
    const current = get().profile;
    if (!current) {
      return { ok: false, error: 'not-found', message: 'Chưa có hồ sơ để cập nhật.' };
    }

    const nextDisplayName =
      patch.displayName !== undefined ? patch.displayName.trim() : current.displayName;
    if (!nextDisplayName) {
      return { ok: false, error: 'invalid-input', message: 'Tên hiển thị không được để trống.' };
    }

    const nextAvatar =
      patch.avatarUrl === null
        ? undefined
        : patch.avatarUrl !== undefined
          ? cleanOptionalText(patch.avatarUrl)
          : current.avatarUrl;

    if (nextAvatar && nextAvatar.length > MAX_AVATAR_DATA_URL_LENGTH) {
      return {
        ok: false,
        error: 'avatar-too-large',
        message: 'Ảnh đại diện vượt quá giới hạn dung lượng lưu trữ cục bộ.',
      };
    }

    const nextProfile: LocalUserProfile = {
      ...current,
      displayName: nextDisplayName,
      demoEmail:
        patch.demoEmail === null
          ? undefined
          : patch.demoEmail !== undefined
            ? cleanOptionalText(patch.demoEmail)
            : current.demoEmail,
      avatarUrl: nextAvatar,
      province:
        patch.province === null
          ? undefined
          : patch.province !== undefined
            ? cleanOptionalText(patch.province)
            : current.province,
      birthDate:
        patch.birthDate === null
          ? undefined
          : patch.birthDate !== undefined
            ? cleanOptionalText(patch.birthDate)
            : current.birthDate,
      interests:
        patch.interests !== undefined
          ? patch.interests.map((s) => s.trim()).filter(Boolean)
          : current.interests,
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.profile, nextProfile);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return {
        ok: false,
        error: writeRes.error ?? 'write-failed',
        message:
          writeRes.error === 'quota-exceeded'
            ? 'Bộ nhớ trình duyệt đã đầy, không thể cập nhật hồ sơ.'
            : 'Không thể cập nhật hồ sơ vào LocalStorage.',
      };
    }

    set({ profile: nextProfile, lastStorageError: null });
    return { ok: true, profile: nextProfile };
  },

  resetDemoProfile: () => {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem(STORAGE_KEYS.profile);
      }
    } catch {
      // Ignore unavailable storage during demo reset
    }
    usePassportStore.getState().resetPassportForDemo();
    useGamesStore.getState().resetGamesForDemo();
    useMissionsStore.getState().resetMissionsForDemo();
    useRewardStore.getState().resetRewardsForDemo();
    set({ profile: null, hydrated: true, lastStorageError: null });
    // Clear profile-scoped fields while preserving persisted shop cart & favorites
    useHeaderBridge.getState().syncDeveloperBSummary({ profileId: null });
  },

  clearStorageError: () => set({ lastStorageError: null }),
}));
