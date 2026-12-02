-- SmartMeal Supabase Database Setup
-- Run this in: Supabase Dashboard → SQL Editor → New Query

-- Each table stores one JSON blob per user (simple & fast for this scale)

create table if not exists sm_pantry (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '[]',
  updated_at timestamptz default now()
);

create table if not exists sm_mealplan (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}',
  updated_at timestamptz default now()
);

create table if not exists sm_shopping (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '[]',
  updated_at timestamptz default now()
);

create table if not exists sm_favourites (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '[]',
  updated_at timestamptz default now()
);

create table if not exists sm_recent (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '[]',
  updated_at timestamptz default now()
);

create table if not exists sm_prefs (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}',
  updated_at timestamptz default now()
);

-- Row Level Security: each user can only access their own rows
alter table sm_pantry     enable row level security;
alter table sm_mealplan   enable row level security;
alter table sm_shopping   enable row level security;
alter table sm_favourites enable row level security;
alter table sm_recent     enable row level security;
alter table sm_prefs      enable row level security;

-- Policies
create policy "Users own their pantry"     on sm_pantry     for all using (auth.uid() = user_id);
create policy "Users own their mealplan"   on sm_mealplan   for all using (auth.uid() = user_id);
create policy "Users own their shopping"   on sm_shopping   for all using (auth.uid() = user_id);
create policy "Users own their favourites" on sm_favourites for all using (auth.uid() = user_id);
create policy "Users own their recent"     on sm_recent     for all using (auth.uid() = user_id);
create policy "Users own their prefs"      on sm_prefs      for all using (auth.uid() = user_id);
