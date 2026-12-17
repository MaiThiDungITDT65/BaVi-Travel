import type { SupabaseClient } from '@supabase/supabase-js';
import { GAME_DEFINITIONS } from '../constants';
import { writeStorageSafe, STORAGE_KEYS } from './storage';
import { useHeaderBridge } from '../stores/bridge';
import { syncDeveloperBBridge } from '../stores/syncDeveloperBBridge';
import { useDestinationFavoritesStore } from '../stores/destinationFavorites';
import { createDefaultGameProgress, useGamesStore } from '../stores/useGamesStore';
import { createDefaultMissionsState, useMissionsStore } from '../stores/useMissionsStore';
import { usePassportStore } from '../stores/usePassportStore';
import { useProfileStore, type LocalUserProfile } from '../stores/useProfileStore';
import {
  createDefaultRewardSnapshot,
  useRewardStore,
} from '../stores/useRewardStore';
import { createEmptyCart, useShopStore } from '../stores/useShopStore';
import type {
  CanonicalRewardSnapshot,
  CartItem,
  CheckIn,
  CheckInFeedback,
  DemoOrder,
  DemoOrderCustomerInfo,
  DemoOrderItem,
  DestinationId,
  GameId,
  GameProgress,
  LuckyPickRecord,
  Nv20DailyClaim,
  Passport,
  RewardSource,
  RewardTransaction,
  TravelMemory,
  UserVoucher,
} from '../types';
import type { Database, Json } from '../types/supabase';
import { isDestinationId, isGameId, toLocalDateKey } from '../utils';

function hasAnyLocalState(): boolean {
  const profile = useProfileStore.getState().profile;
  const passport = usePassportStore.getState().passport;
  const rewardSnapshot = useRewardStore.getState().snapshot;
  const games = useGamesStore.getState().progress;
  const missions = useMissionsStore.getState().state;
  const shop = useShopStore.getState();
  const destFavs = useDestinationFavoritesStore.getState().favoriteIds;

  return Boolean(
    profile ||
      (passport?.checkIns.length ?? 0) > 0 ||
      (passport?.memories?.length ?? 0) > 0 ||
      rewardSnapshot.ledger.transactions.length > 0 ||
      rewardSnapshot.userVouchers.length > 0 ||
      rewardSnapshot.luckyTree.availableTurns > 0 ||
      rewardSnapshot.luckyTree.history.length > 0 ||
      games.totalCompletedGames > 0 ||
      Object.keys(games.resultsByGameId).length > 0 ||
      Boolean(missions.greenTaskOneCompletedAt || missions.greenSetClaimedAt) ||
      shop.cart.items.length > 0 ||
      shop.productFavorites.length > 0 ||
      shop.orders.length > 0 ||
      destFavs.length > 0,
  );
}

export interface CloudSyncResult {
  ok: boolean;
  direction: 'pulled' | 'pushed' | 'skipped';
  error?: string;
}

export async function pushAllLocalStateToCloud(
  userId: string,
  client: SupabaseClient<Database>,
): Promise<CloudSyncResult> {
  try {
    const profile = useProfileStore.getState().profile;
    const passport = usePassportStore.getState().passport;
    const rewards = useRewardStore.getState().snapshot;
    const games = useGamesStore.getState().progress;
    const missions = useMissionsStore.getState().state;
    const shop = useShopStore.getState();
    const destFavorites = useDestinationFavoritesStore.getState().favoriteIds;

    // 1. Profile
    if (profile) {
      const { error } = await client.from('profiles').upsert(
        {
          user_id: userId,
          local_profile_id: profile.id,
          passport_code: profile.passportCode ?? null,
          display_name: profile.displayName,
          province: profile.province ?? null,
          birth_date: profile.birthDate ?? null,
          interests: profile.interests ?? [],
          avatar_url: profile.avatarUrl ?? null,
          demo_email: profile.demoEmail ?? null,
          accepted_terms_at: profile.acceptedTermsAt ?? null,
          unlocked_achievement_ids: passport?.unlockedAchievementIds ?? [],
          created_at: profile.createdAt,
        },
        { onConflict: 'user_id' },
      );
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 2. Passport check-ins
    if (passport && passport.checkIns.length > 0) {
      const checkInRows = passport.checkIns.map((checkIn) => ({
        user_id: userId,
        stamp_id: checkIn.stampId,
        destination_id: checkIn.destinationId ?? '',
        method: checkIn.method === 'alt-code-demo' ? 'alt-code-demo' : 'qr-demo',
        checked_in_at: checkIn.date,
        photo: checkIn.photo ?? null,
        memory: checkIn.memory ?? null,
        review: checkIn.review ?? null,
        feedback: (checkIn.feedback ?? null) as Json,
      }));
      const { error } = await client
        .from('passport_check_ins')
        .upsert(checkInRows, { onConflict: 'user_id,stamp_id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 3. Passport memories (replace set for user cleanly)
    const memories = passport?.memories ?? [];
    const { data: existingMemIds } = await client
      .from('passport_memories')
      .select('id')
      .eq('user_id', userId);
    const localMemIdSet = new Set(memories.map((m) => m.id));
    const memsToDelete = (existingMemIds ?? [])
      .map((row) => row.id)
      .filter((id) => !localMemIdSet.has(id));
    if (memsToDelete.length > 0) {
      const { error } = await client
        .from('passport_memories')
        .delete()
        .eq('user_id', userId)
        .in('id', memsToDelete);
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }
    if (memories.length > 0) {
      const memRows = memories.map((m) => ({
        user_id: userId,
        id: m.id,
        stamp_id: m.stampId,
        destination_id: m.destinationId,
        caption: m.caption ?? null,
        photo_data_url: m.photoDataUrl ?? null,
        created_at: m.createdAt,
        updated_at: m.updatedAt ?? m.createdAt,
      }));
      const { error } = await client
        .from('passport_memories')
        .upsert(memRows, { onConflict: 'user_id,id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 4. Reward transactions
    if (rewards.ledger.transactions.length > 0) {
      const txRows = rewards.ledger.transactions
        .filter((tx) => tx.amount !== 0)
        .map((tx) => ({
          user_id: userId,
          id: tx.id,
          amount: Math.trunc(tx.amount),
          reason: tx.reason,
          source: tx.source ?? null,
          event_key: tx.eventKey ?? null,
          created_at: tx.createdAt,
        }));
      if (txRows.length > 0) {
        const { error } = await client
          .from('reward_transactions')
          .upsert(txRows, { onConflict: 'user_id,id' });
        if (error) return { ok: false, direction: 'pushed', error: error.message };
      }
    }

    // 5. Lucky tree & ledger metadata
    const lastClaimDate =
      rewards.luckyTree.nv20Claims.length > 0
        ? rewards.luckyTree.nv20Claims[rewards.luckyTree.nv20Claims.length - 1].date
        : null;
    const { error: luckyErr } = await client.from('lucky_tree_states').upsert(
      {
        user_id: userId,
        available_turns: Math.max(0, rewards.luckyTree.availableTurns),
        daily_picked_count: Math.min(25, Math.max(0, rewards.luckyTree.dailyState.usedTurns)),
        daily_date: rewards.luckyTree.dailyState.date,
        total_picked_count: Math.max(0, rewards.luckyTree.history.length),
        nv20_claimed_date: lastClaimDate,
        nv20_claims: rewards.luckyTree.nv20Claims as unknown as NonNullable<Json>,
        history: rewards.luckyTree.history as unknown as NonNullable<Json>,
        granted_mission_turn_ids: rewards.luckyTree.grantedMissionTurnIds.map(String),
        claimed_event_keys: rewards.ledger.claimedEventKeys,
        voucher_stock_by_id: rewards.voucherStockById as unknown as NonNullable<Json>,
      },
      { onConflict: 'user_id' },
    );
    if (luckyErr) return { ok: false, direction: 'pushed', error: luckyErr.message };

    // 6. User vouchers
    if (rewards.userVouchers.length > 0) {
      const voucherRows = rewards.userVouchers.map((uv) => ({
        user_id: userId,
        id: uv.id,
        voucher_id: uv.voucherId,
        title: uv.title,
        discount_label: uv.discountLabel ?? null,
        code: uv.code,
        cost_xu: Math.max(0, Math.trunc(uv.costXu)),
        status: uv.status,
        redeemed_at: uv.redeemedAt,
        expires_at: uv.expiresAt,
        used_at: uv.usedAt ?? null,
        condition_text: uv.conditionText ?? null,
        partner_note: uv.partnerNote ?? null,
      }));
      const { error } = await client
        .from('user_vouchers')
        .upsert(voucherRows, { onConflict: 'user_id,id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 7. Game progress
    const gameEntries = Object.values(games.resultsByGameId).filter(
      (entry): entry is NonNullable<typeof entry> => Boolean(entry),
    );
    if (gameEntries.length > 0) {
      const gameRows = gameEntries.map((entry) => {
        const gameId = entry.gameId as GameId;
        const maxReward =
          GAME_DEFINITIONS.find((def) => def.id === gameId)?.maxRewardXu ?? 100;
        const clampedBestReward = Math.min(maxReward, Math.max(0, Math.trunc(entry.bestReward)));
        return {
          user_id: userId,
          game_id: gameId,
          best_score: Math.max(0, Math.trunc(entry.bestScore)),
          best_reward: clampedBestReward,
          awarded_coins: clampedBestReward,
          attempts: Math.max(0, Math.trunc(entry.attempts ?? 1)),
          first_completion_lucky_turn_granted: Boolean(entry.firstCompletionLuckyTurnGranted),
          last_played_at: entry.lastPlayedAt ?? null,
        };
      });
      const { error } = await client
        .from('game_progress')
        .upsert(gameRows, { onConflict: 'user_id,game_id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 8. Missions state
    const { error: missionsErr } = await client.from('missions_states').upsert(
      {
        user_id: userId,
        green_task_one_completed_at: missions.greenTaskOneCompletedAt ?? null,
        green_set_claimed_at: missions.greenSetClaimedAt ?? null,
        green_badge_unlocked: missions.greenBadgeUnlocked,
      },
      { onConflict: 'user_id' },
    );
    if (missionsErr) return { ok: false, direction: 'pushed', error: missionsErr.message };

    // 9. Cart items (replace removed + upsert current)
    const { data: existingCartRows } = await client
      .from('cart_items')
      .select('product_id')
      .eq('user_id', userId);
    const localCartIds = new Set(shop.cart.items.map((item) => item.productId));
    const cartIdsToDelete = (existingCartRows ?? [])
      .map((row) => row.product_id)
      .filter((id) => !localCartIds.has(id));
    if (cartIdsToDelete.length > 0) {
      const { error } = await client
        .from('cart_items')
        .delete()
        .eq('user_id', userId)
        .in('product_id', cartIdsToDelete);
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }
    if (shop.cart.items.length > 0) {
      const cartRows = shop.cart.items.map((item) => ({
        user_id: userId,
        product_id: item.productId,
        quantity: Math.max(1, Math.trunc(item.quantity)),
      }));
      const { error } = await client
        .from('cart_items')
        .upsert(cartRows, { onConflict: 'user_id,product_id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 10. Favorites (product + destination)
    const { data: existingFavRows } = await client
      .from('user_favorites')
      .select('item_type, item_id')
      .eq('user_id', userId);

    const desiredFavRows = [
      ...shop.productFavorites.map((id) => ({
        user_id: userId,
        item_type: 'product' as const,
        item_id: id,
      })),
      ...destFavorites.map((id) => ({
        user_id: userId,
        item_type: 'destination' as const,
        item_id: id,
      })),
    ];
    const desiredFavKeySet = new Set(desiredFavRows.map((r) => `${r.item_type}:${r.item_id}`));
    for (const row of existingFavRows ?? []) {
      if (!desiredFavKeySet.has(`${row.item_type}:${row.item_id}`)) {
        await client
          .from('user_favorites')
          .delete()
          .eq('user_id', userId)
          .eq('item_type', row.item_type)
          .eq('item_id', row.item_id);
      }
    }
    if (desiredFavRows.length > 0) {
      const { error } = await client
        .from('user_favorites')
        .upsert(desiredFavRows, { onConflict: 'user_id,item_type,item_id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    // 11. Demo orders
    if (shop.orders.length > 0) {
      const orderRows = shop.orders.map((order) => ({
        user_id: userId,
        id: order.id,
        status: 'demo',
        total_vnd: Math.max(0, Math.trunc(order.total)),
        items: order.items as unknown as NonNullable<Json>,
        order_items: (order.orderItems ?? null) as unknown as Json,
        customer: (order.customer ?? null) as unknown as Json,
        created_at: order.createdAt,
      }));
      const { error } = await client
        .from('demo_orders')
        .upsert(orderRows, { onConflict: 'user_id,id' });
      if (error) return { ok: false, direction: 'pushed', error: error.message };
    }

    return { ok: true, direction: 'pushed' };
  } catch (error) {
    return {
      ok: false,
      direction: 'pushed',
      error: error instanceof Error ? error.message : 'Đồng bộ lên Supabase thất bại.',
    };
  }
}

export async function pullCloudStateForUser(
  userId: string,
  client: SupabaseClient<Database>,
): Promise<CloudSyncResult> {
  try {
    const [
      profileRes,
      checkInsRes,
      memoriesRes,
      txRes,
      luckyRes,
      vouchersRes,
      gamesRes,
      missionsRes,
      cartRes,
      favoritesRes,
      ordersRes,
    ] = await Promise.all([
      client.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      client
        .from('passport_check_ins')
        .select('*')
        .eq('user_id', userId)
        .order('checked_in_at', { ascending: true }),
      client
        .from('passport_memories')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      client
        .from('reward_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true }),
      client.from('lucky_tree_states').select('*').eq('user_id', userId).maybeSingle(),
      client
        .from('user_vouchers')
        .select('*')
        .eq('user_id', userId)
        .order('redeemed_at', { ascending: false }),
      client.from('game_progress').select('*').eq('user_id', userId),
      client.from('missions_states').select('*').eq('user_id', userId).maybeSingle(),
      client.from('cart_items').select('*').eq('user_id', userId),
      client.from('user_favorites').select('*').eq('user_id', userId),
      client
        .from('demo_orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    const firstError =
      profileRes.error ??
      checkInsRes.error ??
      memoriesRes.error ??
      txRes.error ??
      luckyRes.error ??
      vouchersRes.error ??
      gamesRes.error ??
      missionsRes.error ??
      cartRes.error ??
      favoritesRes.error ??
      ordersRes.error;

    if (firstError) {
      return { ok: false, direction: 'pulled', error: firstError.message };
    }

    const profileRow = profileRes.data;
    const checkInRows = checkInsRes.data ?? [];
    const memoryRows = memoriesRes.data ?? [];
    const txRows = txRes.data ?? [];
    const luckyRow = luckyRes.data;
    const voucherRows = vouchersRes.data ?? [];
    const gameRows = gamesRes.data ?? [];
    const missionsRow = missionsRes.data;
    const cartRows = cartRes.data ?? [];
    const favoriteRows = favoritesRes.data ?? [];
    const orderRows = ordersRes.data ?? [];

    const hasCloudData = Boolean(
      profileRow ||
        checkInRows.length > 0 ||
        memoryRows.length > 0 ||
        txRows.length > 0 ||
        voucherRows.length > 0 ||
        gameRows.length > 0 ||
        cartRows.length > 0 ||
        favoriteRows.length > 0 ||
        orderRows.length > 0 ||
        (luckyRow &&
          (luckyRow.available_turns > 0 ||
            luckyRow.daily_picked_count > 0 ||
            luckyRow.total_picked_count > 0 ||
            luckyRow.claimed_event_keys.length > 0)) ||
        Boolean(
          missionsRow &&
            (missionsRow.green_task_one_completed_at || missionsRow.green_set_claimed_at),
        ),
    );

    if (!hasCloudData) {
      if (hasAnyLocalState()) {
        return pushAllLocalStateToCloud(userId, client);
      }
      return { ok: true, direction: 'skipped' };
    }

    // Apply pulled snapshot locally
    const hydratedProfile: LocalUserProfile | null = profileRow
      ? {
          id: profileRow.local_profile_id || userId,
          displayName: profileRow.display_name,
          createdAt: profileRow.created_at,
          passportCode: profileRow.passport_code ?? undefined,
          avatarUrl: profileRow.avatar_url ?? undefined,
          province: profileRow.province ?? undefined,
          birthDate: profileRow.birth_date ?? undefined,
          interests: profileRow.interests.length > 0 ? profileRow.interests : undefined,
          acceptedTermsAt: profileRow.accepted_terms_at ?? undefined,
          demoEmail: profileRow.demo_email ?? undefined,
        }
      : null;

    if (hydratedProfile) {
      writeStorageSafe(STORAGE_KEYS.profile, hydratedProfile);
      useProfileStore.setState({
        profile: hydratedProfile,
        hydrated: true,
        lastStorageError: null,
      });

      const checkIns: CheckIn[] = checkInRows.map((row) => ({
        stampId: row.stamp_id,
        destinationId: row.destination_id,
        date: row.checked_in_at,
        method: row.method === 'alt-code-demo' ? 'alt-code-demo' : 'qr-demo',
        photo: row.photo ?? undefined,
        memory: row.memory ?? undefined,
        review: row.review ?? undefined,
        feedback: (row.feedback as unknown as CheckInFeedback | null) ?? undefined,
      }));

      const memories: TravelMemory[] = memoryRows.map((row) => ({
        id: row.id,
        stampId: row.stamp_id,
        destinationId: row.destination_id,
        caption: row.caption ?? undefined,
        photoDataUrl: row.photo_data_url ?? undefined,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      const passport: Passport = {
        userId: hydratedProfile.id,
        checkIns,
        memories,
        unlockedAchievementIds:
          profileRow?.unlocked_achievement_ids?.length
            ? profileRow.unlocked_achievement_ids
            : ['milestone-L1'],
      };

      writeStorageSafe(STORAGE_KEYS.passport, passport);
      usePassportStore.setState({
        passport,
        hydrated: true,
        lastStorageError: null,
      });
    }

    // Rewards & Lucky Tree
    const defaultRewards = createDefaultRewardSnapshot();
    const todayKey = toLocalDateKey();
    const transactions: RewardTransaction[] = txRows.map((row) => ({
      id: row.id,
      amount: row.amount,
      reason: row.reason,
      createdAt: row.created_at,
      source: (row.source as RewardSource | null) ?? undefined,
      eventKey: row.event_key ?? undefined,
    }));

    const isSameLuckyDay = luckyRow?.daily_date === todayKey;
    const rewardSnapshot: CanonicalRewardSnapshot = {
      ledger: {
        transactions,
        claimedEventKeys:
          luckyRow?.claimed_event_keys ??
          transactions.map((t) => t.eventKey).filter((k): k is string => Boolean(k)),
      },
      luckyTree: {
        availableTurns: luckyRow?.available_turns ?? 0,
        dailyState: {
          date: todayKey,
          usedTurns: isSameLuckyDay ? (luckyRow?.daily_picked_count ?? 0) : 0,
        },
        nv20Claims: (luckyRow?.nv20_claims as unknown as Nv20DailyClaim[] | null) ?? [],
        history: (luckyRow?.history as unknown as LuckyPickRecord[] | null) ?? [],
        grantedMissionTurnIds: luckyRow?.granted_mission_turn_ids ?? [],
      },
      userVouchers: voucherRows.map((row) => ({
        id: row.id,
        voucherId: row.voucher_id,
        title: row.title,
        discountLabel: row.discount_label ?? undefined,
        code: row.code,
        costXu: row.cost_xu,
        status: row.status as UserVoucher['status'],
        redeemedAt: row.redeemed_at,
        expiresAt: row.expires_at,
        usedAt: row.used_at ?? undefined,
        conditionText: row.condition_text ?? undefined,
        partnerNote: row.partner_note ?? undefined,
      })),
      voucherStockById:
        luckyRow?.voucher_stock_by_id &&
        typeof luckyRow.voucher_stock_by_id === 'object' &&
        !Array.isArray(luckyRow.voucher_stock_by_id)
          ? (luckyRow.voucher_stock_by_id as Record<string, number>)
          : defaultRewards.voucherStockById,
    };

    writeStorageSafe(STORAGE_KEYS.rewards, rewardSnapshot);
    useRewardStore.setState({
      snapshot: rewardSnapshot,
      hydrated: true,
      lastStorageError: null,
    });

    // Game progress
    const resultsByGameId: GameProgress['resultsByGameId'] = {};
    for (const row of gameRows) {
      if (!isGameId(row.game_id)) continue;
      resultsByGameId[row.game_id] = {
        gameId: row.game_id,
        bestScore: row.best_score,
        bestReward: row.best_reward,
        attempts: row.attempts,
        firstCompletionLuckyTurnGranted: row.first_completion_lucky_turn_granted,
        lastPlayedAt: row.last_played_at ?? undefined,
      };
    }
    const completedCount = Object.values(resultsByGameId).filter(
      (r) => r && (r.bestReward > 0 || r.firstCompletionLuckyTurnGranted),
    ).length;
    const gameProgress: GameProgress =
      gameRows.length > 0
        ? {
            resultsByGameId,
            totalCompletedGames: completedCount,
          }
        : createDefaultGameProgress();

    writeStorageSafe(STORAGE_KEYS.games, gameProgress);
    useGamesStore.setState({
      progress: gameProgress,
      hydrated: true,
      lastStorageError: null,
    });

    // Missions state
    const missionsState = missionsRow
      ? {
          greenTaskOneCompletedAt: missionsRow.green_task_one_completed_at ?? undefined,
          greenSetClaimedAt: missionsRow.green_set_claimed_at ?? undefined,
          greenBadgeUnlocked: missionsRow.green_badge_unlocked,
        }
      : createDefaultMissionsState();

    writeStorageSafe(STORAGE_KEYS.missions, missionsState);
    useMissionsStore.setState({
      state: missionsState,
      hydrated: true,
      lastStorageError: null,
    });

    // Shop cart, product favorites, demo orders & destination favorites
    const cart =
      cartRows.length > 0
        ? {
            items: cartRows.map((row) => ({
              productId: row.product_id,
              quantity: row.quantity,
            })),
            updatedAt: new Date().toISOString(),
          }
        : createEmptyCart();

    const productFavorites = favoriteRows
      .filter((row) => row.item_type === 'product')
      .map((row) => row.item_id);

    const destinationFavorites = favoriteRows
      .filter((row) => row.item_type === 'destination' && isDestinationId(row.item_id))
      .map((row) => row.item_id as DestinationId);

    const orders: DemoOrder[] = orderRows.map((row) => ({
      id: row.id,
      status: 'demo',
      total: row.total_vnd,
      items: (row.items as unknown as CartItem[]) ?? [],
      orderItems: (row.order_items as unknown as DemoOrderItem[] | null) ?? undefined,
      customer: (row.customer as unknown as DemoOrderCustomerInfo | null) ?? undefined,
      createdAt: row.created_at,
    }));

    writeStorageSafe(STORAGE_KEYS.cart, cart);
    writeStorageSafe(STORAGE_KEYS.productFavorites, productFavorites);
    writeStorageSafe(STORAGE_KEYS.orders, orders);
    useShopStore.setState({
      cart,
      productFavorites,
      orders,
      hydrated: true,
      lastStorageError: null,
    });

    writeStorageSafe(STORAGE_KEYS.favorites, destinationFavorites);
    useDestinationFavoritesStore.setState({
      favoriteIds: destinationFavorites,
      hydrated: true,
      lastWriteError: null,
    });
    useHeaderBridge.getState().syncDeveloperASummary({
      destinationFavoritesCount: destinationFavorites.length,
    });
    syncDeveloperBBridge();

    return { ok: true, direction: 'pulled' };
  } catch (error) {
    return {
      ok: false,
      direction: 'pulled',
      error: error instanceof Error ? error.message : 'Không thể tải dữ liệu từ Supabase.',
    };
  }
}
