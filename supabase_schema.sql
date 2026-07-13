-- ==========================================
-- TRADEX JOURNAL DATABASE SCHEMA
-- Execute this script in your Supabase SQL Editor.
-- ==========================================

-- 1. Create Profiles Table (extends Auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  experience text,
  preferred_pairs text[],
  strategy_name text,
  sessions text[],
  timeframes text[],
  entry_rules text,
  exit_rules text,
  risk_per_trade text,
  avatar text, -- stores base64 profile image
  notify_breaches boolean default true,
  weekly_report boolean default true,
  daily_reminder boolean default false,
  marketing_updates boolean default false,
  theme text default 'midnight-gold',
  active_strategy_id text default 'smc',
  starting_balance numeric default null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Strategies Table
create table public.strategies (
  id text not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  sessions text[] default '{}',
  timeframes text[] default '{}',
  entry_rules text,
  exit_rules text,
  risk_per_trade text,
  is_original boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id, user_id)
);

-- 3. Create Trades Table
create table public.trades (
  id text not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  pair text not null,
  dir text not null, -- BUY or SELL
  entry text not null,
  exit text not null,
  lot_size text not null,
  stop_loss text not null,
  take_profit text not null,
  result text not null, -- Win, Loss, Breakeven
  r_multiple text not null,
  pnl text not null,
  session text not null, -- Asian, London, New York, Overlap
  timeframe text not null,
  setup_tag text not null,
  entry_rules_followed boolean default true,
  entry_rules_reason text,
  exit_rules_followed boolean default true,
  exit_rules_reason text,
  risk_rules_followed boolean default true,
  risk_rules_reason text,
  pre_trade_notes text,
  post_trade_notes text,
  date text not null,
  screenshot_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id, user_id)
);

-- Enable RLS for all tables
alter table public.profiles enable row level security;
alter table public.strategies enable row level security;
alter table public.trades enable row level security;

-- Setup RLS Policies

-- Profiles: Users can select, insert, update their own profiles
create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- Strategies: Users can select, insert, update, delete their own strategies
create policy "Users can view their own strategies" on public.strategies
  for select using (auth.uid() = user_id);

create policy "Users can insert their own strategies" on public.strategies
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own strategies" on public.strategies
  for update using (auth.uid() = user_id);

create policy "Users can delete their own strategies" on public.strategies
  for delete using (auth.uid() = user_id);

-- Trades: Users can select, insert, update, delete their own trades
create policy "Users can view their own trades" on public.trades
  for select using (auth.uid() = user_id);

create policy "Users can insert their own trades" on public.trades
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own trades" on public.trades
  for update using (auth.uid() = user_id);

create policy "Users can delete their own trades" on public.trades
  for delete using (auth.uid() = user_id);

-- 4. Automatically create a profile row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, theme)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'midnight-gold');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- MULTI-ACCOUNT SUPPORT ADDITIONS
-- ==========================================

-- 5. Create Accounts Table (composite key on id, user_id)
create table public.accounts (
  id text not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  account_type text not null, -- 'Prop Firm' | 'Live' | 'Demo'
  starting_balance numeric not null,
  profit_target numeric,
  max_drawdown_limit numeric,
  is_active boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id, user_id)
);

-- Enable RLS
alter table public.accounts enable row level security;

-- RLS Policies
create policy "Users can view their own accounts" on public.accounts
  for select using (auth.uid() = user_id);

create policy "Users can insert their own accounts" on public.accounts
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own accounts" on public.accounts
  for update using (auth.uid() = user_id);

create policy "Users can delete their own accounts" on public.accounts
  for delete using (auth.uid() = user_id);

-- 6. Add account_id to trades table with foreign key constraint
alter table public.trades add column account_id text;
alter table public.trades add constraint fk_trades_account foreign key (account_id, user_id) references public.accounts(id, user_id) on delete set null;

-- Migration Script for Existing Data:
-- Run this in Supabase SQL editor to create the tables, RLS policies, constraints,
-- and seed a default account for existing users while linking old trades.
--
-- CREATE TABLE public.accounts (
--   id text NOT NULL,
--   user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
--   name text NOT NULL,
--   account_type text NOT NULL,
--   starting_balance numeric NOT NULL,
--   profit_target numeric,
--   max_drawdown_limit numeric,
--   is_active boolean DEFAULT false,
--   created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
--   PRIMARY KEY (id, user_id)
-- );
-- ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can view their own accounts" ON public.accounts FOR SELECT USING (auth.uid() = user_id);
-- CREATE POLICY "Users can insert their own accounts" ON public.accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
-- CREATE POLICY "Users can update their own accounts" ON public.accounts FOR UPDATE USING (auth.uid() = user_id);
-- CREATE POLICY "Users can delete their own accounts" ON public.accounts FOR DELETE USING (auth.uid() = user_id);
-- ALTER TABLE public.trades ADD COLUMN account_id text;
-- ALTER TABLE public.trades ADD CONSTRAINT fk_trades_account FOREIGN KEY (account_id, user_id) REFERENCES public.accounts(id, user_id) ON DELETE SET NULL;
-- INSERT INTO public.accounts (id, user_id, name, account_type, starting_balance, is_active)
-- SELECT 'default-acc', id, 'Default Account', 'Live', COALESCE(starting_balance, 10000), true
-- FROM public.profiles;
-- UPDATE public.trades SET account_id = 'default-acc' WHERE account_id IS NULL;

