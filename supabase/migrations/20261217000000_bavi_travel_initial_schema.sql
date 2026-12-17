-- BaVi-Travel Hybrid Supabase Schema (PostgreSQL + RLS)
-- Maps Developer A destination favorites & Developer B passport/ledger/games/missions/shop state.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. User Profiles & Unlocked Passport Achievement IDs
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  local_profile_id text not null,
  passport_code text unique,
  display_name text not null,
  province text,
  birth_date text,
  interests text[] not null default '{}'::text[],
  avatar_url text,
  demo_email text,
  accepted_terms_at timestamptz,
  unlocked_achievement_ids text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 2. Passport Check-ins (12 Stamps P01-P12)
create table public.passport_check_ins (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  stamp_id text not null,
  destination_id text not null,
  method text not null default 'qr-demo' check (method in ('qr-demo', 'alt-code-demo')),
  checked_in_at timestamptz not null default now(),
  photo text,
  memory text,
  review text,
  feedback jsonb,
  unique (user_id, stamp_id)
);

create index passport_check_ins_user_id_idx on public.passport_check_ins (user_id);

-- 3. Passport Travel Memories
create table public.passport_memories (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  stamp_id text not null,
  destination_id text not null,
  caption text,
  photo_data_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create trigger set_passport_memories_updated_at
before update on public.passport_memories
for each row execute function public.set_updated_at();

-- 4. Single Canonical Xu Reward Ledger Transactions
create table public.reward_transactions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  amount integer not null check (amount <> 0),
  reason text not null,
  source text,
  event_key text,
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  unique (user_id, event_key)
);

-- 5. Lucky Tree State, Daily 25 Cap, NV20 Claims & Canonical Ledger Metadata
create table public.lucky_tree_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  available_turns integer not null default 0 check (available_turns >= 0),
  daily_picked_count integer not null default 0 check (daily_picked_count >= 0 and daily_picked_count <= 25),
  daily_date text not null,
  total_picked_count integer not null default 0 check (total_picked_count >= 0),
  nv20_claimed_date text,
  nv20_claims jsonb not null default '[]'::jsonb,
  history jsonb not null default '[]'::jsonb,
  granted_mission_turn_ids text[] not null default '{}'::text[],
  claimed_event_keys text[] not null default '{}'::text[],
  voucher_stock_by_id jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger set_lucky_tree_states_updated_at
before update on public.lucky_tree_states
for each row execute function public.set_updated_at();

-- 6. User Voucher Wallet (V01-V20)
create table public.user_vouchers (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  voucher_id text not null,
  title text not null,
  discount_label text,
  code text not null,
  cost_xu integer not null default 0 check (cost_xu >= 0),
  status text not null check (status in ('active', 'used', 'expired')),
  redeemed_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  condition_text text,
  partner_note text,
  primary key (user_id, id)
);

-- 7. Confirmed 3 Mini-Games Progress
create table public.game_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (game_id in ('bavi-quiz', 'landmark-guess', 'bavi-farm')),
  best_score integer not null default 0 check (best_score >= 0),
  best_reward integer not null default 0 check (best_reward >= 0 and best_reward <= 100),
  awarded_coins integer not null default 0 check (awarded_coins >= 0 and awarded_coins <= 100),
  attempts integer not null default 0 check (attempts >= 0),
  first_completion_lucky_turn_granted boolean not null default false,
  last_played_at timestamptz,
  primary key (user_id, game_id)
);

-- 8. Green Travel Missions Set
create table public.missions_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  green_task_one_completed_at timestamptz,
  green_set_claimed_at timestamptz,
  green_badge_unlocked boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger set_missions_states_updated_at
before update on public.missions_states
for each row execute function public.set_updated_at();

-- 9. Simulated Cart Items
create table public.cart_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  quantity integer not null check (quantity >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create trigger set_cart_items_updated_at
before update on public.cart_items
for each row execute function public.set_updated_at();

-- 10. Product & Destination Favorites
create table public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('product', 'destination')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

-- 11. Demo Orders (status = 'demo')
create table public.demo_orders (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  status text not null check (status = 'demo'),
  total_vnd integer not null check (total_vnd >= 0),
  items jsonb not null default '[]'::jsonb,
  order_items jsonb,
  customer jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Enable RLS & Explicit Privileges across all 11 tables
do $$
declare
  tbl text;
  tables text[] := array[
    'profiles',
    'passport_check_ins',
    'passport_memories',
    'reward_transactions',
    'lucky_tree_states',
    'user_vouchers',
    'game_progress',
    'missions_states',
    'cart_items',
    'user_favorites',
    'demo_orders'
  ];
begin
  foreach tbl in array tables loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('revoke all on table public.%I from anon', tbl);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', tbl);

    execute format(
      'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)',
      tbl || '_select_own',
      tbl
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',
      tbl || '_insert_own',
      tbl
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      tbl || '_update_own',
      tbl
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',
      tbl || '_delete_own',
      tbl
    );
  end loop;
end $$;
