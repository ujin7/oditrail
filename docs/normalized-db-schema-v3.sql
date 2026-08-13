-- ============================================================
-- OdiTrail DB schema v3
-- tourist_spots + audio_guides + missions
-- ============================================================
-- Usage
-- 1. Run this in Supabase SQL Editor.
-- 2. If the old experience_contents table exists, this script copies
--    its data into the new normalized tables.
-- 3. Existing shared_trips data is preserved.
--
-- Notes
-- - This script does not drop experience_contents.
-- - The current app still reads experience_contents, so update app code
--   before removing the old table.
-- ============================================================

create extension if not exists pgcrypto;

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- 1. Tourist spots
-- ============================================================

create table if not exists public.tourist_spots (
  spot_id text primary key,
  spot_name text not null,
  api_title text,
  city text not null,
  detailed_address text,
  category text default '관광지',
  tags text[] default array[]::text[],
  lat double precision,
  lng double precision,
  thumbnail_url text,
  image_url text,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  constraint tourist_spots_lat_range
    check (lat is null or (lat between -90 and 90)),
  constraint tourist_spots_lng_range
    check (lng is null or (lng between -180 and 180))
);

drop trigger if exists trg_tourist_spots_updated_at on public.tourist_spots;
create trigger trg_tourist_spots_updated_at
before update on public.tourist_spots
for each row execute procedure public.update_updated_at();

create index if not exists idx_tourist_spots_city
  on public.tourist_spots (city);

create index if not exists idx_tourist_spots_active
  on public.tourist_spots (is_active);

create index if not exists idx_tourist_spots_api_title
  on public.tourist_spots (api_title);

create index if not exists idx_tourist_spots_sort
  on public.tourist_spots (city, sort_order, spot_name);

create index if not exists idx_tourist_spots_tags
  on public.tourist_spots using gin (tags);

comment on table public.tourist_spots is
  'OdiTrail 관광지 기본 정보. 지도, 검색, 코스 생성, 카드 표시의 기준 테이블.';
comment on column public.tourist_spots.spot_id is
  '관광지 고유 ID. 예: gyeongju-bulguksa-1';
comment on column public.tourist_spots.spot_name is
  '앱에 표시하는 관광지 이름.';
comment on column public.tourist_spots.api_title is
  '공공데이터/오디오 API 매칭용 원본 명칭.';
comment on column public.tourist_spots.city is
  '관광지가 속한 도시/지역. 예: 경주, 안동, 구미';
comment on column public.tourist_spots.detailed_address is
  '상세 주소. 지도 보정과 검색에 사용.';
comment on column public.tourist_spots.category is
  '관광지 분류. 예: 역사문화, 자연, 체험';
comment on column public.tourist_spots.tags is
  '검색, 추천, UI 표시용 태그 배열.';
comment on column public.tourist_spots.lat is
  '위도. 카카오맵 마커와 주변 장소 검색에 사용.';
comment on column public.tourist_spots.lng is
  '경도. 카카오맵 마커와 주변 장소 검색에 사용.';
comment on column public.tourist_spots.thumbnail_url is
  '목록, 카드, 공유 미리보기용 작은 이미지 URL.';
comment on column public.tourist_spots.image_url is
  '상세 화면과 대표 비주얼용 이미지 URL.';
comment on column public.tourist_spots.sort_order is
  '지역별 표시 순서.';
comment on column public.tourist_spots.is_active is
  '앱 노출 여부.';

-- ============================================================
-- 2. Audio guides
-- ============================================================

create table if not exists public.audio_guides (
  audio_guide_id uuid primary key default gen_random_uuid(),
  spot_id text not null references public.tourist_spots (spot_id) on delete cascade,
  source text not null default 'oditrail',
  language text not null default 'ko',
  tid text,
  tlid text,
  has_official_audio boolean default false,
  audio_url text,
  script text,
  tts_script text,
  tts_rate double precision default 0.88,
  tts_pitch double precision default 1.0,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  constraint audio_guides_source_check
    check (source in ('official', 'oditrail', 'tts')),
  constraint audio_guides_language_check
    check (language ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  constraint audio_guides_tts_rate_range
    check (tts_rate is null or (tts_rate between 0.5 and 1.5)),
  constraint audio_guides_tts_pitch_range
    check (tts_pitch is null or (tts_pitch between 0.0 and 2.0))
);

drop trigger if exists trg_audio_guides_updated_at on public.audio_guides;
create trigger trg_audio_guides_updated_at
before update on public.audio_guides
for each row execute procedure public.update_updated_at();

create index if not exists idx_audio_guides_spot
  on public.audio_guides (spot_id);

create index if not exists idx_audio_guides_active
  on public.audio_guides (is_active);

create index if not exists idx_audio_guides_source_language
  on public.audio_guides (source, language);

create index if not exists idx_audio_guides_tid_tlid
  on public.audio_guides (tid, tlid);

create unique index if not exists uq_audio_guides_spot_source_language_sort
  on public.audio_guides (spot_id, source, language, sort_order);

comment on table public.audio_guides is
  '관광지별 오디오/해설 콘텐츠. 공식 오디오, OdiTrail 자체 해설, TTS 대본을 관리.';
comment on column public.audio_guides.audio_guide_id is
  '오디오 가이드 고유 ID.';
comment on column public.audio_guides.spot_id is
  '연결된 관광지 ID.';
comment on column public.audio_guides.source is
  '오디오/해설 출처. official, oditrail, tts 중 하나.';
comment on column public.audio_guides.language is
  '언어 코드. 예: ko, en, ja, zh';
comment on column public.audio_guides.tid is
  '공식 오디오 API 관광지 ID.';
comment on column public.audio_guides.tlid is
  '공식 오디오 API 해설 ID.';
comment on column public.audio_guides.has_official_audio is
  '공식 mp3 보유 여부.';
comment on column public.audio_guides.audio_url is
  '직접 재생 가능한 오디오 파일 URL.';
comment on column public.audio_guides.script is
  '화면에 표시할 해설 원문.';
comment on column public.audio_guides.tts_script is
  'TTS가 읽을 전용 대본.';
comment on column public.audio_guides.tts_rate is
  'TTS 읽기 속도.';
comment on column public.audio_guides.tts_pitch is
  'TTS 음높이.';
comment on column public.audio_guides.sort_order is
  '한 관광지 안에서 오디오 표시 순서.';

-- ============================================================
-- 3. Missions
-- ============================================================

create table if not exists public.missions (
  mission_id uuid primary key default gen_random_uuid(),
  spot_id text not null references public.tourist_spots (spot_id) on delete cascade,
  content text not null,
  question text,
  difficulty text default 'normal',
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  constraint missions_difficulty_check
    check (difficulty in ('easy', 'normal', 'hard'))
);

drop trigger if exists trg_missions_updated_at on public.missions;
create trigger trg_missions_updated_at
before update on public.missions
for each row execute procedure public.update_updated_at();

create index if not exists idx_missions_spot
  on public.missions (spot_id);

create index if not exists idx_missions_active
  on public.missions (is_active);

create index if not exists idx_missions_difficulty
  on public.missions (difficulty);

create unique index if not exists uq_missions_spot_sort
  on public.missions (spot_id, sort_order);

comment on table public.missions is
  '관광지별 현장 미션과 여행 기록 질문.';
comment on column public.missions.mission_id is
  '미션 고유 ID.';
comment on column public.missions.spot_id is
  '연결된 관광지 ID.';
comment on column public.missions.content is
  '현장에서 수행할 미션 내용.';
comment on column public.missions.question is
  '여행 기록을 유도하는 질문.';
comment on column public.missions.difficulty is
  '미션 난이도. easy, normal, hard 중 하나.';
comment on column public.missions.sort_order is
  '한 관광지 안에서 미션 표시 순서.';

-- ============================================================
-- 4. Shared trips
-- ============================================================

create table if not exists public.shared_trips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date text,
  region text,
  spots jsonb not null,
  course jsonb not null,
  thumbnail_url text,
  created_at timestamptz default now()
);

-- ============================================================
-- 5. Read model for the app
-- ============================================================
-- This view returns one active guide and one active mission per spot.
-- Use it while migrating the React app away from experience_contents.

create or replace view public.spot_experience_view as
select
  s.spot_id as id,
  s.city as region,
  s.spot_name as title,
  s.api_title,
  a.tid as odii_tid,
  a.tlid as odii_tlid,
  coalesce(a.has_official_audio, false) as has_official_audio,
  s.category,
  coalesce(m.difficulty, 'normal') as difficulty,
  30 as duration_min,
  s.lat,
  s.lng,
  null::text as intro,
  a.script as story,
  a.tts_script,
  a.tts_rate,
  a.tts_pitch,
  m.content as mission,
  m.question,
  s.tags,
  s.thumbnail_url,
  s.image_url,
  s.sort_order,
  s.is_active,
  s.created_at,
  s.updated_at
from public.tourist_spots s
left join lateral (
  select *
  from public.audio_guides ag
  where ag.spot_id = s.spot_id
    and ag.is_active = true
  order by
    case ag.source
      when 'oditrail' then 1
      when 'tts' then 2
      when 'official' then 3
      else 9
    end,
    ag.sort_order,
    ag.created_at
  limit 1
) a on true
left join lateral (
  select *
  from public.missions ms
  where ms.spot_id = s.spot_id
    and ms.is_active = true
  order by ms.sort_order, ms.created_at
  limit 1
) m on true;

comment on view public.spot_experience_view is
  '앱 조회용 read model. tourist_spots, audio_guides, missions를 기존 experience_contents 형태에 가깝게 합쳐서 반환.';

-- ============================================================
-- 6. Optional migration from old experience_contents
-- ============================================================

do $$
begin
  if to_regclass('public.experience_contents') is not null then
    insert into public.tourist_spots (
      spot_id,
      spot_name,
      api_title,
      city,
      category,
      tags,
      lat,
      lng,
      thumbnail_url,
      image_url,
      sort_order,
      is_active,
      created_at,
      updated_at
    )
    select
      id,
      title,
      api_title,
      region,
      category,
      coalesce(tags, array[]::text[]),
      lat,
      lng,
      thumbnail_url,
      image_url,
      sort_order,
      is_active,
      created_at,
      updated_at
    from public.experience_contents
    on conflict (spot_id) do update
    set
      spot_name = excluded.spot_name,
      api_title = excluded.api_title,
      city = excluded.city,
      category = excluded.category,
      tags = excluded.tags,
      lat = excluded.lat,
      lng = excluded.lng,
      thumbnail_url = excluded.thumbnail_url,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      updated_at = now();

    insert into public.audio_guides (
      spot_id,
      source,
      language,
      tid,
      tlid,
      has_official_audio,
      script,
      tts_script,
      tts_rate,
      tts_pitch,
      sort_order,
      is_active,
      created_at,
      updated_at
    )
    select
      id,
      'oditrail',
      'ko',
      odii_tid,
      odii_tlid,
      has_official_audio,
      story,
      tts_script,
      tts_rate,
      tts_pitch,
      1,
      is_active,
      created_at,
      updated_at
    from public.experience_contents ec
    where not exists (
      select 1
      from public.audio_guides ag
      where ag.spot_id = ec.id
        and ag.source = 'oditrail'
        and ag.language = 'ko'
        and ag.sort_order = 1
    );

    insert into public.missions (
      spot_id,
      content,
      question,
      difficulty,
      sort_order,
      is_active,
      created_at,
      updated_at
    )
    select
      id,
      mission,
      question,
      difficulty,
      1,
      is_active,
      created_at,
      updated_at
    from public.experience_contents ec
    where mission is not null
      and btrim(mission) <> ''
      and not exists (
        select 1
        from public.missions ms
        where ms.spot_id = ec.id
          and ms.sort_order = 1
      );
  end if;
end;
$$;

-- ============================================================
-- 7. RLS
-- ============================================================

alter table public.tourist_spots enable row level security;
alter table public.audio_guides enable row level security;
alter table public.missions enable row level security;
alter table public.shared_trips enable row level security;

grant usage on schema public to anon, authenticated;

grant select on table public.tourist_spots to anon, authenticated;
grant select on table public.audio_guides to anon, authenticated;
grant select on table public.missions to anon, authenticated;
grant select on table public.spot_experience_view to anon, authenticated;
grant select, insert on table public.shared_trips to anon, authenticated;

drop policy if exists "Anyone can read active tourist spots" on public.tourist_spots;
create policy "Anyone can read active tourist spots"
on public.tourist_spots
for select
using (is_active = true);

drop policy if exists "Anyone can read active audio guides" on public.audio_guides;
create policy "Anyone can read active audio guides"
on public.audio_guides
for select
using (is_active = true);

drop policy if exists "Anyone can read active missions" on public.missions;
create policy "Anyone can read active missions"
on public.missions
for select
using (is_active = true);

drop policy if exists "Anyone can read shared trips" on public.shared_trips;
create policy "Anyone can read shared trips"
on public.shared_trips
for select
using (true);

drop policy if exists "Anyone can create shared trips" on public.shared_trips;
create policy "Anyone can create shared trips"
on public.shared_trips
for insert
with check (true);

-- ============================================================
-- 8. Data checks
-- ============================================================

-- Region summary
select city, count(*) as spot_count
from public.tourist_spots
where is_active = true
group by city
order by city;

-- Missing map coordinates
select spot_id, spot_name, city
from public.tourist_spots
where is_active = true
  and (lat is null or lng is null)
order by city, sort_order, spot_name;

-- Official audio marked true but missing tid/tlid
select s.spot_name, a.source, a.tid, a.tlid
from public.audio_guides a
join public.tourist_spots s on s.spot_id = a.spot_id
where a.is_active = true
  and a.has_official_audio = true
  and (a.tid is null or a.tlid is null);

-- Duplicate display order inside the same city
select city, sort_order, count(*) as duplicate_count
from public.tourist_spots
where is_active = true
group by city, sort_order
having count(*) > 1
order by city, sort_order;
