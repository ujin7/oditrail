-- ============================================================
-- OdiTrail · user profiles
-- ============================================================
-- Supabase Auth의 auth.users를 원본 계정 테이블로 두고,
-- 앱에서 표시/관리할 사용자 프로필만 public.profiles에 저장합니다.
--
-- 실행 위치:
-- Supabase Dashboard > SQL Editor
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  email text,
  provider text,
  provider_user_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute procedure public.update_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    display_name,
    avatar_url,
    email,
    provider,
    provider_user_id
  )
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'nickname'
    ),
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      new.raw_user_meta_data->>'picture',
      new.raw_user_meta_data->>'profile_image_url'
    ),
    new.email,
    new.raw_app_meta_data->>'provider',
    new.raw_user_meta_data->>'provider_id'
  )
  on conflict (id) do update set
    display_name = coalesce(excluded.display_name, public.profiles.display_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    email = coalesce(excluded.email, public.profiles.email),
    provider = coalesce(excluded.provider, public.profiles.provider),
    provider_user_id = coalesce(excluded.provider_user_id, public.profiles.provider_user_id),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 이미 가입된 테스트 계정이 있다면 아래 쿼리로 프로필을 한 번 생성할 수 있습니다.
insert into public.profiles (
  id,
  display_name,
  avatar_url,
  email,
  provider,
  provider_user_id
)
select
  id,
  coalesce(
    raw_user_meta_data->>'full_name',
    raw_user_meta_data->>'name',
    raw_user_meta_data->>'nickname'
  ),
  coalesce(
    raw_user_meta_data->>'avatar_url',
    raw_user_meta_data->>'picture',
    raw_user_meta_data->>'profile_image_url'
  ),
  email,
  raw_app_meta_data->>'provider',
  raw_user_meta_data->>'provider_id'
from auth.users
on conflict (id) do nothing;
