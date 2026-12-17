import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import * as supabaseClientModule from '../src/services/supabaseClient';
import {
  createHybridSupabaseClient,
  getSupabaseClient,
  isSupabaseConfigured,
} from '../src/services/supabaseClient';
import { pullCloudStateForUser, pushAllLocalStateToCloud } from '../src/services/supabaseSync';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import { useAuthStore } from '../src/stores/useAuthStore';
import { createDefaultGameProgress, useGamesStore } from '../src/stores/useGamesStore';
import { createDefaultMissionsState, useMissionsStore } from '../src/stores/useMissionsStore';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import { createDefaultRewardSnapshot, useRewardStore } from '../src/stores/useRewardStore';
import { createEmptyCart, useShopStore } from '../src/stores/useShopStore';
import { useDestinationFavoritesStore } from '../src/stores/destinationFavorites';
import type { Database } from '../src/types/supabase';

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

function installMockStorage(): void {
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
      store.set(key, value);
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: mock,
  });
}

function resetStores(): void {
  useProfileStore.setState({ profile: null, hydrated: false, lastStorageError: null });
  usePassportStore.setState({ passport: null, hydrated: false, lastStorageError: null });
  useRewardStore.setState({
    snapshot: createDefaultRewardSnapshot(),
    hydrated: false,
    lastStorageError: null,
  });
  useGamesStore.setState({
    progress: createDefaultGameProgress(),
    hydrated: false,
    lastStorageError: null,
  });
  useMissionsStore.setState({
    state: createDefaultMissionsState(),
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
  useDestinationFavoritesStore.setState({
    favoriteIds: [],
    hydrated: false,
    lastWriteError: null,
  });
  resetHeaderBridge();
}

function createFakeSupabaseClient(initialTables?: Partial<Record<string, unknown[]>>) {
  const db: Record<string, Record<string, unknown>[]> = {
    profiles: [],
    passport_check_ins: [],
    passport_memories: [],
    reward_transactions: [],
    lucky_tree_states: [],
    user_vouchers: [],
    game_progress: [],
    missions_states: [],
    cart_items: [],
    user_favorites: [],
    demo_orders: [],
    ...(initialTables as Record<string, Record<string, unknown>[]> | undefined),
  };

  const client = {
    from(table: string) {
      const filters: Array<{ col: string; val: unknown; op: 'eq' | 'in' }> = [];
      const applyFilters = (rows: Record<string, unknown>[]) =>
        rows.filter((row) =>
          filters.every((f) =>
            f.op === 'eq'
              ? row[f.col] === f.val
              : Array.isArray(f.val) && f.val.includes(row[f.col]),
          ),
        );

      const builder = {
        select: () => builder,
        eq: (col: string, val: unknown) => {
          filters.push({ col, val, op: 'eq' });
          return builder;
        },
        in: (col: string, val: unknown[]) => {
          filters.push({ col, val, op: 'in' });
          return builder;
        },
        order: () => builder,
        maybeSingle: async () => ({
          data: applyFilters(db[table])[0] ?? null,
          error: null,
        }),
        then: (resolve: (value: { data: unknown[]; error: null }) => void) =>
          resolve({ data: applyFilters(db[table]), error: null }),
        upsert: async (payload: Record<string, unknown> | Record<string, unknown>[]) => {
          const rows = Array.isArray(payload) ? payload : [payload];
          db[table] = [...rows];
          return { error: null };
        },
        delete: () => ({
          eq: (col: string, val: unknown) => {
            filters.push({ col, val, op: 'eq' });
            return {
              in: async (col2: string, val2: unknown[]) => {
                filters.push({ col: col2, val: val2, op: 'in' });
                const toRemove = new Set(applyFilters(db[table]));
                db[table] = db[table].filter((r) => !toRemove.has(r));
                return { error: null };
              },
              eq: (col2: string, val2: unknown) => {
                filters.push({ col: col2, val: val2, op: 'eq' });
                return {
                  eq: async (col3: string, val3: unknown) => {
                    filters.push({ col: col3, val: val3, op: 'eq' });
                    const toRemove = new Set(applyFilters(db[table]));
                    db[table] = db[table].filter((r) => !toRemove.has(r));
                    return { error: null };
                  },
                };
              },
            };
          },
        }),
      };
      return builder;
    },
  };

  return { client: client as unknown as SupabaseClient<Database>, db };
}

describe('Supabase Hybrid Client & Sync', () => {
  beforeEach(() => {
    installMockStorage();
    resetStores();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    }
  });

  it('trả về null an toàn khi thiếu URL hoặc key và tạo client an toàn kể cả trên Node 20', async () => {
    expect(createHybridSupabaseClient('', '')).toBeNull();
    expect(createHybridSupabaseClient('https://example.supabase.co', '')).toBeNull();
    expect(
      createHybridSupabaseClient('https://example.supabase.co', 'sb_publishable_demo_key'),
    ).not.toBeNull();

    if (!isSupabaseConfigured) {
      expect(getSupabaseClient()).toBeNull();
      const loginRes = await useAuthStore.getState().signInWithEmail('a@b.com', '123456');
      expect(loginRes.ok).toBe(false);
    } else {
      expect(getSupabaseClient()).not.toBeNull();
    }
  });

  it('tự đẩy dữ liệu LocalStorage lên cloud nếu tài khoản Supabase mới chưa có dữ liệu', async () => {
    useProfileStore.getState().createProfile({
      displayName: 'Minh An Cloud',
      acceptedTerms: true,
    });
    useShopStore.getState().addToCart('sp-01', 2);

    const { client, db } = createFakeSupabaseClient();
    const res = await pullCloudStateForUser('uid-123', client);

    expect(res.ok).toBe(true);
    expect(res.direction).toBe('pushed');
    expect(db.profiles).toHaveLength(1);
    expect(db.profiles[0].display_name).toBe('Minh An Cloud');
    expect(db.cart_items).toHaveLength(1);
    expect(db.cart_items[0].quantity).toBe(2);
  });

  it('tải dữ liệu từ Supabase về đầy đủ các store cục bộ và đồng bộ Header Bridge', async () => {
    const { client } = createFakeSupabaseClient({
      profiles: [
        {
          user_id: 'uid-999',
          local_profile_id: 'prof-cloud-1',
          passport_code: 'BV-9999',
          display_name: 'Du Khách Mây Ba Vì',
          province: 'Hà Nội',
          birth_date: null,
          interests: ['Thiên nhiên'],
          avatar_url: null,
          demo_email: 'dukhach@example.com',
          accepted_terms_at: '2026-12-17T05:00:00Z',
          unlocked_achievement_ids: ['milestone-L1'],
          created_at: '2026-12-17T05:00:00Z',
          updated_at: '2026-12-17T05:00:00Z',
        },
      ],
      reward_transactions: [
        {
          user_id: 'uid-999',
          id: 'tx-1',
          amount: 120,
          reason: 'Khởi tạo & check-in',
          source: 'profile-init',
          event_key: 'evt-1',
          created_at: '2026-12-17T05:01:00Z',
        },
      ],
      lucky_tree_states: [
        {
          user_id: 'uid-999',
          available_turns: 4,
          daily_picked_count: 1,
          daily_date: '2026-12-17',
          total_picked_count: 1,
          nv20_claimed_date: null,
          nv20_claims: [],
          history: [],
          granted_mission_turn_ids: [],
          claimed_event_keys: ['evt-1'],
          voucher_stock_by_id: {},
          updated_at: '2026-12-17T05:02:00Z',
        },
      ],
      cart_items: [
        {
          user_id: 'uid-999',
          product_id: 'sp-01',
          quantity: 2,
          updated_at: '2026-12-17T05:03:00Z',
        },
      ],
      user_favorites: [
        {
          user_id: 'uid-999',
          item_type: 'product',
          item_id: 'sp-05',
          created_at: '2026-12-17T05:03:00Z',
        },
        {
          user_id: 'uid-999',
          item_type: 'destination',
          item_id: 'D01',
          created_at: '2026-12-17T05:03:00Z',
        },
      ],
    });

    const pullRes = await pullCloudStateForUser('uid-999', client);
    expect(pullRes.ok).toBe(true);
    expect(pullRes.direction).toBe('pulled');

    expect(useProfileStore.getState().profile?.displayName).toBe('Du Khách Mây Ba Vì');
    expect(useShopStore.getState().cart.items[0].quantity).toBe(2);
    expect(useShopStore.getState().productFavorites).toEqual(['sp-05']);
    expect(useDestinationFavoritesStore.getState().favoriteIds).toEqual(['D01']);

    const bridge = useHeaderBridge.getState();
    expect(bridge.greenCoins).toBe(120);
    expect(bridge.availableLuckyTurns).toBe(4);
    expect(bridge.cartCount).toBe(2);
    expect(bridge.favoritesCount).toBe(2);

    const pushRes = await pushAllLocalStateToCloud('uid-999', client);
    expect(pushRes.ok).toBe(true);
  });

  it('hỗ trợ Anonymous Auth 1 chạm, thông báo rõ nếu Dashboard chưa bật và cho gắn Email nâng cấp', async () => {
    const { client, db } = createFakeSupabaseClient();
    const anonUser = { id: 'anon-123', is_anonymous: true };

    const authMock = {
      signInAnonymously: vi
        .fn()
        .mockResolvedValueOnce({
          data: { user: null, session: null },
          error: { message: 'Anonymous sign-ins are disabled' },
        })
        .mockResolvedValueOnce({
          data: {
            user: anonUser,
            session: { access_token: 'tok', user: anonUser },
          },
          error: null,
        }),
      updateUser: vi.fn().mockResolvedValue({
        data: { user: { ...anonUser, email: 'nangcap@example.com' } },
        error: null,
      }),
    };

    (client as unknown as { auth: typeof authMock }).auth = authMock;
    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue(client);

    useAuthStore.setState({
      user: null,
      session: null,
      isAnonymous: false,
      error: null,
      notice: null,
    });

    // Trường hợp Dashboard chưa bật Allow Anonymous Sign-Ins
    const disabledRes = await useAuthStore.getState().signInAnonymously();
    expect(disabledRes.ok).toBe(false);
    expect(disabledRes.error).toContain('Allow Anonymous Sign-Ins');

    // Trường hợp thành công: tạo sẵn dữ liệu local trước khi bấm 1 chạm -> tự đẩy lên cloud
    useShopStore.getState().addToCart('sp-01', 1);
    const okRes = await useAuthStore.getState().signInAnonymously();
    expect(okRes.ok).toBe(true);
    expect(useAuthStore.getState().isAnonymous).toBe(true);
    expect(db.cart_items).toHaveLength(1);

    // Gắn Email nâng cấp tài khoản ẩn danh
    const upgradeRes = await useAuthStore.getState().linkEmailToAnonymous('nangcap@example.com');
    expect(upgradeRes.ok).toBe(true);
    expect(upgradeRes.requiresEmailConfirmation).toBe(true);
    expect(authMock.updateUser).toHaveBeenCalledWith({ email: 'nangcap@example.com' });
  });
});
