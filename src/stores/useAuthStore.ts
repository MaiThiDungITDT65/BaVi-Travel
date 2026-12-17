import { useEffect } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabaseClient';
import { pullCloudStateForUser, pushAllLocalStateToCloud } from '../services/supabaseSync';
import { useDestinationFavoritesStore } from './destinationFavorites';
import { useGamesStore } from './useGamesStore';
import { useMissionsStore } from './useMissionsStore';
import { usePassportStore } from './usePassportStore';
import { useProfileStore } from './useProfileStore';
import { useRewardStore } from './useRewardStore';
import { useShopStore } from './useShopStore';

export interface AuthActionResult {
  ok: boolean;
  requiresEmailConfirmation?: boolean;
  error?: string;
}

export interface AuthStoreState {
  isConfigured: boolean;
  initialized: boolean;
  loading: boolean;
  syncing: boolean;
  user: User | null;
  session: Session | null;
  isAnonymous: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  notice: string | null;
  initAuth: () => void;
  signInAnonymously: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  linkEmailToAnonymous: (email: string) => Promise<AuthActionResult>;
  setPasswordForAccount: (password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<AuthActionResult>;
  clearMessages: () => void;
}

let authInitialized = false;
let storeListenersRegistered = false;
let isApplyingCloudPull = false;
let pushDebounceTimer: ReturnType<typeof setTimeout> | null = null;

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('anonymous_provider_disabled') || lower.includes('anonymous sign-ins are disabled')) {
    return 'Chưa bật Anonymous Sign-Ins trên Supabase Dashboard. Hãy bật mục Allow Anonymous Sign-Ins trong Authentication → Providers rồi thử lại.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa đúng.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Tài khoản chưa xác nhận email. Vui lòng mở hộp thư để bấm liên kết xác thực.';
  }
  if (lower.includes('user already registered')) {
    return 'Email này đã được đăng ký trước đó. Hãy chuyển sang mục Đăng nhập.';
  }
  if (lower.includes('password should be at least')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  return message;
}

function scheduleAutoPush(): void {
  if (isApplyingCloudPull) return;
  const { user } = useAuthStore.getState();
  const client = getSupabaseClient();
  if (!user || !client) return;

  if (pushDebounceTimer) {
    clearTimeout(pushDebounceTimer);
  }
  pushDebounceTimer = setTimeout(() => {
    pushDebounceTimer = null;
    void useAuthStore.getState().syncNow();
  }, 1200);
}

function ensureAutoSyncSubscriptions(): void {
  if (storeListenersRegistered) return;
  storeListenersRegistered = true;

  useProfileStore.subscribe(scheduleAutoPush);
  usePassportStore.subscribe(scheduleAutoPush);
  useRewardStore.subscribe(scheduleAutoPush);
  useGamesStore.subscribe(scheduleAutoPush);
  useMissionsStore.subscribe(scheduleAutoPush);
  useShopStore.subscribe(scheduleAutoPush);
  useDestinationFavoritesStore.subscribe(scheduleAutoPush);
}

async function applyCloudPullForSession(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  useAuthStore.setState({ syncing: true, error: null });
  isApplyingCloudPull = true;
  try {
    const res = await pullCloudStateForUser(userId, client);
    if (!res.ok) {
      useAuthStore.setState({
        syncing: false,
        error: res.error ?? 'Đồng bộ dữ liệu từ Supabase thất bại.',
      });
      return;
    }
    useAuthStore.setState({
      syncing: false,
      lastSyncedAt: new Date().toISOString(),
      notice:
        res.direction === 'pushed'
          ? 'Đã tải dữ liệu hiện có trên máy lên tài khoản Supabase của bạn.'
          : res.direction === 'pulled'
            ? 'Đã đồng bộ dữ liệu hộ chiếu & ví Xu xanh từ Supabase.'
            : null,
    });
  } finally {
    isApplyingCloudPull = false;
  }
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  isConfigured: isSupabaseConfigured,
  initialized: false,
  loading: false,
  syncing: false,
  user: null,
  session: null,
  isAnonymous: false,
  lastSyncedAt: null,
  error: null,
  notice: null,

  initAuth: () => {
    if (authInitialized) return;
    authInitialized = true;

    const client = getSupabaseClient();
    if (!client) {
      set({ isConfigured: false, initialized: true });
      return;
    }

    ensureAutoSyncSubscriptions();

    void client.auth.getSession().then(({ data, error }) => {
      if (error) {
        set({ initialized: true, error: mapSupabaseAuthError(error.message) });
        return;
      }
      const session = data.session ?? null;
      const user = session?.user ?? null;
      set({ initialized: true, session, user, isAnonymous: Boolean(user?.is_anonymous) });
      if (user) {
        void applyCloudPullForSession(user.id);
      }
    });

    client.auth.onAuthStateChange((event, session) => {
      const prevUserId = get().user?.id;
      const nextUser = session?.user ?? null;
      set({
        session,
        user: nextUser,
        isAnonymous: Boolean(nextUser?.is_anonymous),
        initialized: true,
      });

      if (event === 'SIGNED_IN' && nextUser && nextUser.id !== prevUserId) {
        void applyCloudPullForSession(nextUser.id);
      }
      if (event === 'SIGNED_OUT') {
        set({ lastSyncedAt: null, isAnonymous: false });
      }
    });
  },

  signInAnonymously: async () => {
    const client = getSupabaseClient();
    if (!client) {
      const msg = 'Chưa cấu hình biến môi trường Supabase.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    set({ loading: true, error: null, notice: null });
    const { data, error } = await client.auth.signInAnonymously();
    if (error) {
      const friendly = mapSupabaseAuthError(error.message);
      set({ loading: false, error: friendly });
      return { ok: false, error: friendly };
    }

    const user = data.user ?? data.session?.user ?? null;
    set({
      loading: false,
      session: data.session ?? null,
      user,
      isAnonymous: Boolean(user?.is_anonymous ?? true),
    });

    if (user) {
      await applyCloudPullForSession(user.id);
    }
    return { ok: true };
  },

  signInWithEmail: async (email, password) => {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Chưa cấu hình biến môi trường Supabase.' };
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      const msg = 'Vui lòng nhập đầy đủ Email và Mật khẩu.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    set({ loading: true, error: null, notice: null });
    const { data, error } = await client.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      const friendly = mapSupabaseAuthError(error.message);
      set({ loading: false, error: friendly });
      return { ok: false, error: friendly };
    }

    const nextUser = data.user ?? null;
    set({
      loading: false,
      session: data.session ?? null,
      user: nextUser,
      isAnonymous: Boolean(nextUser?.is_anonymous),
    });
    if (nextUser) {
      await applyCloudPullForSession(nextUser.id);
    }
    return { ok: true };
  },

  signUpWithEmail: async (email, password) => {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Chưa cấu hình biến môi trường Supabase.' };
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      const msg = 'Vui lòng nhập Email hợp lệ và mật khẩu tối thiểu 6 ký tự.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    set({ loading: true, error: null, notice: null });
    const { data, error } = await client.auth.signUp({
      email: trimmedEmail,
      password,
    });

    if (error) {
      const friendly = mapSupabaseAuthError(error.message);
      set({ loading: false, error: friendly });
      return { ok: false, error: friendly };
    }

    const nextUser = data.user ?? null;
    const needsConfirmation = !data.session;
    set({
      loading: false,
      session: data.session ?? null,
      user: nextUser,
      isAnonymous: Boolean(nextUser?.is_anonymous),
      notice: needsConfirmation
        ? 'Đăng ký thành công! Vui lòng kiểm tra hộp thư email để bấm liên kết xác thực trước khi đăng nhập.'
        : 'Đăng ký và đăng nhập thành công.',
    });

    if (data.session && nextUser) {
      await applyCloudPullForSession(nextUser.id);
    }

    return { ok: true, requiresEmailConfirmation: needsConfirmation };
  },

  linkEmailToAnonymous: async (email) => {
    const client = getSupabaseClient();
    const currentUser = get().user;
    if (!client || !currentUser) {
      const msg = 'Bạn cần ở trong phiên đồng bộ trước khi gắn Email.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      const msg = 'Vui lòng nhập địa chỉ Email hợp lệ.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    set({ loading: true, error: null, notice: null });
    const { data, error } = await client.auth.updateUser({
      email: trimmedEmail,
    });

    if (error) {
      const friendly = mapSupabaseAuthError(error.message);
      set({ loading: false, error: friendly });
      return { ok: false, error: friendly };
    }

    const updatedUser = data.user ?? currentUser;
    set({
      loading: false,
      user: updatedUser,
      isAnonymous: Boolean(updatedUser.is_anonymous),
      notice: `Đã gửi liên kết xác thực tới ${trimmedEmail}. Sau khi bấm xác nhận trong hộp thư, bạn có thể đặt mật khẩu để dùng trên thiết bị khác.`,
    });
    return { ok: true, requiresEmailConfirmation: true };
  },

  setPasswordForAccount: async (password) => {
    const client = getSupabaseClient();
    const currentUser = get().user;
    if (!client || !currentUser) {
      const msg = 'Bạn cần đăng nhập trước khi đặt mật khẩu.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    if (password.length < 6) {
      const msg = 'Mật khẩu cần tối thiểu 6 ký tự.';
      set({ error: msg });
      return { ok: false, error: msg };
    }

    set({ loading: true, error: null, notice: null });
    const { data, error } = await client.auth.updateUser({ password });
    if (error) {
      const friendly = mapSupabaseAuthError(error.message);
      set({ loading: false, error: friendly });
      return { ok: false, error: friendly };
    }

    set({
      loading: false,
      user: data.user ?? currentUser,
      isAnonymous: Boolean((data.user ?? currentUser).is_anonymous),
      notice: 'Đã cập nhật mật khẩu cho tài khoản Supabase.',
    });
    return { ok: true };
  },

  signOut: async () => {
    const client = getSupabaseClient();
    if (!client) return;
    if (pushDebounceTimer) {
      clearTimeout(pushDebounceTimer);
      pushDebounceTimer = null;
    }
    set({ loading: true, error: null, notice: null });
    await client.auth.signOut();
    set({
      loading: false,
      session: null,
      user: null,
      isAnonymous: false,
      lastSyncedAt: null,
      notice: 'Đã đăng xuất khỏi đồng bộ Supabase; dữ liệu hiện tại vẫn được giữ cục bộ trên thiết bị.',
    });
  },

  syncNow: async () => {
    const client = getSupabaseClient();
    const user = get().user;
    if (!client || !user) {
      return { ok: false, error: 'Bạn chưa đăng nhập tài khoản đồng bộ Supabase.' };
    }

    set({ syncing: true, error: null });
    const res = await pushAllLocalStateToCloud(user.id, client);
    if (!res.ok) {
      set({
        syncing: false,
        error: res.error ?? 'Đồng bộ lên Supabase thất bại.',
      });
      return { ok: false, error: res.error };
    }

    const nowIso = new Date().toISOString();
    set({
      syncing: false,
      lastSyncedAt: nowIso,
    });
    return { ok: true };
  },

  clearMessages: () => set({ error: null, notice: null }),
}));

export function useAuthHydration(): void {
  useEffect(() => {
    useAuthStore.getState().initAuth();
  }, []);
}
