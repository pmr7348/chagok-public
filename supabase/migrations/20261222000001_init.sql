-- 차곡 — 첫 데이터 표 · 접근 권한(RLS)
-- 규칙의 정본: design/02-structure/flows.md · design/03-rules/design-rules.md / 구현 참고: src/mocks/api.ts · src/mocks/data/world.ts
-- 원칙
--   · 모든 사용자 데이터 표에 user_id 가 있고, RLS 로 「user_id = 로그인한 사람」 인 줄만 읽고 쓴다
--   · 하위 표는 (부모 id, user_id) 복합 외래키로 묶어, 남의 목표 밑에 내 항목을 붙일 수 없게 한다
--   · 상태(완료 · 놓침 · 예정)와 달성률은 저장하지 않고 계산한다
--   · 탈퇴 = auth.users 삭제 → 모든 표가 연쇄 삭제된다

-- ── 공통 ───────────────────────────────────────────────────────
-- 서버 시계는 UTC — 「오늘」은 한국 날짜로 정한다 (PLAN 5절)
create or replace function public.kst_today() returns date
language sql stable
set search_path = ''
as $$ select (now() at time zone 'Asia/Seoul')::date $$;

-- ── profiles: 사용자 한 명 ────────────────────────────────────
create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  nickname         text not null default '',
  -- 주 시작 요일 — 바꾸면 다음 주부터 적용 (week_start_from 이전은 week_start_prev 를 따른다)
  week_start       text not null default 'mon' check (week_start in ('mon', 'sun')),
  week_start_prev  text check (week_start_prev in ('mon', 'sun')),
  week_start_from  date,
  terms_agreed_at  timestamptz,
  terms_version    text,
  onboarded_at     timestamptz,
  -- 온보딩이 정한 첫 배치 날짜 (오늘보다 뒤면 today 「아직 시작 전」)
  first_date       date,
  created_at       timestamptz not null default now()
);

-- 카카오로 처음 로그인하면 profiles 한 줄을 만든다 — 닉네임만 받는다
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'nickname',
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'user_name',
      new.raw_user_meta_data ->> 'preferred_username',
      ''
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── goals: 큰 목표 ────────────────────────────────────────────
create table public.goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60),
  color_n         smallint not null check (color_n between 1 and 8),
  category        text not null check (category in ('health', 'study', 'reading', 'life', 'other')),
  -- 온보딩 추천에서 골랐으면 그 id — 분야를 바꾸면 지운다 (flows 「목표 분야 · 아이콘 규칙」)
  sample_id       text,
  start_date      date not null,
  end_date        date not null,
  -- 지난 목표를 다시 시작했으면 원래 목표 (F8 4단계)
  restarted_from  uuid references public.goals (id) on delete set null,
  created_at      timestamptz not null default now(),
  check (end_date >= start_date),
  unique (id, user_id)
);
create index goals_user_idx on public.goals (user_id, end_date);

-- ── sub_goals: 세부목표 ───────────────────────────────────────
create table public.sub_goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id     uuid not null,
  name        text not null check (char_length(name) between 1 and 60),
  start_date  date not null,
  end_date    date not null,
  sort        smallint not null default 0,
  -- 지우기 되돌리기용 (wk-30) — 값이 있으면 화면에 보이지 않는다
  deleted_at  timestamptz,
  created_at  timestamptz not null default now(),
  check (end_date >= start_date),
  unique (id, user_id),
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);
create index sub_goals_goal_idx on public.sub_goals (goal_id);

-- ── checklists: 체크리스트 (반복 규칙) ─────────────────────────
create table public.checklists (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sub_goal_id  uuid not null,
  name         text not null check (char_length(name) between 1 and 60),
  -- days = 요일 고정(자동 배치) / count = 주 n회(트레이에서 놓는다)
  repeat       text not null check (repeat in ('days', 'count')),
  days         text[] not null default '{}'
               check (days <@ array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']::text[]),
  count        smallint not null check (count between 1 and 7),
  -- 이 날부터 배치된다 (요일을 바꾸면 바꾼 날 이후만 다시 만든다)
  active_from  date not null,
  sort         smallint not null default 0,
  deleted_at   timestamptz,
  -- 세부목표를 지울 때 함께 지워졌으면 그 세부목표 — 되돌리기에서 함께 살린다
  deleted_with uuid,
  created_at   timestamptz not null default now(),
  check ((repeat = 'days' and cardinality(days) between 1 and 7 and count = cardinality(days))
      or (repeat = 'count' and cardinality(days) = 0)),
  unique (id, user_id),
  foreign key (sub_goal_id, user_id) references public.sub_goals (id, user_id) on delete cascade
);
create index checklists_sub_idx on public.checklists (sub_goal_id);

-- ── blocks: 주간 계획의 한 칸 (그 날 할 일 하나) ──────────────
create table public.blocks (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  checklist_id   uuid not null,
  date           date not null,
  time           time,
  len            smallint not null default 1 check (len between 1 and 12),
  -- auto     = 요일 고정 체크리스트가 만든 칸
  -- count    = 주 n회 체크리스트를 트레이에서 놓은 칸
  -- returned = 배치 취소로 트레이에 돌아온 것을 다시 놓은 칸
  -- carried  = 지난주에서 넘어온 것을 놓은 칸
  -- moved    = 놓친 일을 다른 날로 옮긴 칸
  source         text not null check (source in ('auto', 'count', 'returned', 'carried', 'moved')),
  -- auto 칸이 만들어진 날 (한 번 정해지면 바뀌지 않는다 — 다시 만들 때 겹치지 않게)
  auto_date      date,
  -- 주간 계획에서 옮기기 전 날짜 (되돌리기용)
  prev_date      date,
  -- 놓친 일을 옮겨서 생긴 칸이면 원래 칸 (되돌리기용)
  from_block     uuid references public.blocks (id) on delete set null,
  done_at        timestamptz,
  -- 놓친 일 처리: done = 완료로 바꿈 / moved = 다른 날로 옮김 / next-week = 다음 주로 넘김
  missed_action  text check (missed_action in ('done', 'moved', 'next-week')),
  -- 배치 취소 (되돌리기용 — 값이 있으면 세지 않는다)
  deleted_at     timestamptz,
  created_at     timestamptz not null default now(),
  check ((source = 'auto') = (auto_date is not null)),
  foreign key (checklist_id, user_id) references public.checklists (id, user_id) on delete cascade
);
create index blocks_user_date_idx on public.blocks (user_id, date);
create index blocks_checklist_idx on public.blocks (checklist_id, date);
create unique index blocks_auto_once on public.blocks (checklist_id, auto_date) where source = 'auto';

-- ── tray_entries: 트레이에 저장해 둘 것 ────────────────────────
-- 주 n회 몫은 저장하지 않고 계산한다 (count − 그 주에 놓은 count 칸). 여기는 그 밖의 것만:
--   returned = 배치를 취소해 돌아온 것 / carried = 지난주 놓친 일을 다음 주로 넘긴 것
create table public.tray_entries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start    date not null,
  checklist_id  uuid not null,
  reason        text not null check (reason in ('returned', 'carried')),
  qty           smallint not null check (qty >= 0),
  -- carried 면 넘긴 원래 칸 (되돌리기용)
  from_block    uuid references public.blocks (id) on delete set null,
  created_at    timestamptz not null default now(),
  foreign key (checklist_id, user_id) references public.checklists (id, user_id) on delete cascade
);
create index tray_user_week_idx on public.tray_entries (user_id, week_start);

-- ── week_confirms: 「이번 주 계획 확인」 ───────────────────────
create table public.week_confirms (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start    date not null,
  confirmed_at  timestamptz not null default now(),
  primary key (user_id, week_start)
);

-- ── events: 검증 지표용 행동 기록 (쓰기만) ─────────────────────
create table public.events (
  id       bigint generated always as identity primary key,
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name     text not null check (name in ('login', 'onboarding_complete', 'place', 'check', 'plan_confirm', 'week_open')),
  props    jsonb not null default '{}',
  at       timestamptz not null default now()
);
create index events_name_at_idx on public.events (name, at);

-- ── notices: 공지 · 점검 안내 (관리자만 쓴다) ───────────────────
create table public.notices (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('notice', 'maintenance')),
  body       text not null default '',
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  check (ends_at > starts_at)
);

-- ── 접근 권한 (RLS) ───────────────────────────────────────────
alter table public.profiles      enable row level security;
alter table public.goals         enable row level security;
alter table public.sub_goals     enable row level security;
alter table public.checklists    enable row level security;
alter table public.blocks        enable row level security;
alter table public.tray_entries  enable row level security;
alter table public.week_confirms enable row level security;
alter table public.events        enable row level security;
alter table public.notices       enable row level security;

-- 로그인 안 한 사람(anon)은 사용자 데이터 표에 아예 닿지 못한다 (RLS 위에 한 겹 더)
revoke all on public.profiles, public.goals, public.sub_goals, public.checklists, public.blocks,
              public.tray_entries, public.week_confirms, public.events
  from anon;

-- profiles: 내 줄만 읽고 고친다. 만들기는 가입 트리거만, 지우기는 탈퇴(auth.users 삭제)만
create policy "profiles: 내 것 읽기" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: 내 것 고치기" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, delete on public.profiles from authenticated;

-- 목표 · 세부목표 · 체크리스트 · 칸 · 트레이 · 계획 확인: 내 줄만 전부
create policy "goals: 내 것만" on public.goals
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "sub_goals: 내 것만" on public.sub_goals
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "checklists: 내 것만" on public.checklists
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "blocks: 내 것만" on public.blocks
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "tray_entries: 내 것만" on public.tray_entries
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "week_confirms: 내 것만" on public.week_confirms
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- events: 내 기록을 남기기만 한다 (읽기 · 고치기 · 지우기 없음 — 집계는 관리자가)
create policy "events: 내 것 남기기" on public.events
  for insert to authenticated with check (user_id = (select auth.uid()));
revoke select, update, delete on public.events from authenticated;

-- notices: 누구나 읽기 (점검 안내는 로그인 전에도 보인다) · 쓰기는 관리자(service_role)만
create policy "notices: 누구나 읽기" on public.notices
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.notices from anon, authenticated;
