-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ===== Profiles =====
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nickname text,
  avatar_url text,
  skin_type text check (skin_type in ('dry', 'oily', 'combination', 'sensitive', 'normal')),
  birth_year integer,
  gender text check (gender in ('male', 'female', 'other', 'prefer_not_to_say')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ===== Products =====
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  brand text,
  category text not null check (category in (
    'cleanser', 'toner', 'serum', 'emulsion', 'cream',
    'sunscreen', 'mask', 'eye_cream', 'oil', 'other'
  )),
  rating integer check (rating >= 1 and rating <= 5),
  review text,
  opened_at date,
  expires_at date,
  is_active boolean default true not null,
  image_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.products enable row level security;

create policy "Users can view own products"
  on public.products for select
  using (auth.uid() = user_id);

create policy "Users can insert own products"
  on public.products for insert
  with check (auth.uid() = user_id);

create policy "Users can update own products"
  on public.products for update
  using (auth.uid() = user_id);

create policy "Users can delete own products"
  on public.products for delete
  using (auth.uid() = user_id);

-- ===== Daily Logs =====
create table public.daily_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  log_date date not null,
  overall_score integer check (overall_score >= 1 and overall_score <= 5),
  skin_conditions text[] default '{}',
  notes text,
  water_intake_ml integer,
  sleep_hours numeric(3,1),
  sleep_quality text check (sleep_quality in ('good', 'average', 'poor')),
  meal_quality text check (meal_quality in ('good', 'average', 'poor')),
  meal_notes text,
  weather text,
  temperature numeric(4,1),
  humidity integer,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, log_date)
);

alter table public.daily_logs enable row level security;

create policy "Users can view own daily logs"
  on public.daily_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert own daily logs"
  on public.daily_logs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own daily logs"
  on public.daily_logs for update
  using (auth.uid() = user_id);

create policy "Users can delete own daily logs"
  on public.daily_logs for delete
  using (auth.uid() = user_id);

-- ===== Skincare Records =====
create table public.skincare_records (
  id uuid default uuid_generate_v4() primary key,
  daily_log_id uuid references public.daily_logs on delete cascade not null,
  product_id uuid references public.products on delete set null,
  product_name text not null,
  routine_time text not null check (routine_time in ('morning', 'evening')),
  order_index integer not null default 0,
  created_at timestamptz default now() not null
);

alter table public.skincare_records enable row level security;

create policy "Users can view own skincare records"
  on public.skincare_records for select
  using (
    exists (
      select 1 from public.daily_logs
      where daily_logs.id = skincare_records.daily_log_id
      and daily_logs.user_id = auth.uid()
    )
  );

create policy "Users can insert own skincare records"
  on public.skincare_records for insert
  with check (
    exists (
      select 1 from public.daily_logs
      where daily_logs.id = skincare_records.daily_log_id
      and daily_logs.user_id = auth.uid()
    )
  );

create policy "Users can update own skincare records"
  on public.skincare_records for update
  using (
    exists (
      select 1 from public.daily_logs
      where daily_logs.id = skincare_records.daily_log_id
      and daily_logs.user_id = auth.uid()
    )
  );

create policy "Users can delete own skincare records"
  on public.skincare_records for delete
  using (
    exists (
      select 1 from public.daily_logs
      where daily_logs.id = skincare_records.daily_log_id
      and daily_logs.user_id = auth.uid()
    )
  );

-- ===== Updated at trigger =====
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger update_products_updated_at
  before update on public.products
  for each row execute procedure public.update_updated_at();

create trigger update_daily_logs_updated_at
  before update on public.daily_logs
  for each row execute procedure public.update_updated_at();
