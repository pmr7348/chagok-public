-- 차곡 — 요일 고정 칸 자동 생성 · 온보딩 저장
-- 두 함수 모두 security invoker: 부른 사람의 권한(RLS)으로 돈다 — 남의 데이터에는 닿지 않는다

-- 목표 기간이 너무 길면 자동 칸이 지나치게 많아진다 — 최대 3년 (다시 실행해도 되게 먼저 지운다)
alter table public.goals drop constraint if exists goals_period_max;
alter table public.sub_goals drop constraint if exists sub_goals_period_max;
alter table public.goals add constraint goals_period_max check (end_date - start_date <= 1095);
alter table public.sub_goals add constraint sub_goals_period_max check (end_date - start_date <= 1095);

-- 요일 고정 체크리스트의 칸을 p_from 부터 목표 끝날까지 만든다 (이미 있는 날은 건너뛴다)
-- 기준: 가짜 서버 blocksOn — 요일이 맞고 · active_from 이후 · 목표 기간 안. 시간 없음 · 길이 1
create or replace function public.gen_auto_blocks(p_checklist uuid, p_from date) returns integer
language plpgsql security invoker
set search_path = ''
as $$
declare
  n integer;
begin
  insert into public.blocks (user_id, checklist_id, date, source, auto_date)
  select c.user_id, c.id, d, 'auto', d
  from public.checklists c
  join public.sub_goals s on s.id = c.sub_goal_id
  join public.goals g on g.id = s.goal_id
  cross join lateral (
    select greatest(p_from, c.active_from, g.start_date) + i as d
    from generate_series(0, g.end_date - greatest(p_from, c.active_from, g.start_date)) as i
  ) days
  where c.id = p_checklist
    and c.repeat = 'days'
    and c.deleted_at is null
    and s.deleted_at is null
    and (array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])[extract(isodow from d)::int] = any (c.days)
  on conflict (checklist_id, auto_date) where source = 'auto' do nothing;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- 온보딩을 마칠 때 목표 · 세부목표 · 체크리스트 · 첫 칸을 한 번에 저장한다 (중간에 실패하면 전부 취소)
-- 입력 모양 = 가짜 서버 POST /api/onboarding/complete 본문:
--   { goal: { name, n, category, sampleId? }, period: { start, end },
--     subs: [{ id, name }], checklists: [{ id, name, sub?, days[] }], firstDate }
create or replace function public.complete_onboarding(p jsonb) returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  g_start date := (p -> 'period' ->> 'start')::date;
  g_end date := (p -> 'period' ->> 'end')::date;
  first date := (p ->> 'firstDate')::date;
  gid uuid;
  sid uuid;
  cid uuid;
  first_sub uuid;
  sub_map jsonb := '{}';
  sub jsonb;
  ck jsonb;
  ck_days text[];
  i integer := 0;
  made integer := 0;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if g_start is null or g_end is null or first is null then
    raise exception 'period and firstDate are required' using errcode = '22023';
  end if;
  if jsonb_array_length(coalesce(p -> 'subs', '[]')) = 0 then
    raise exception 'at least one sub goal is required' using errcode = '22023';
  end if;

  insert into public.goals (name, color_n, category, sample_id, start_date, end_date)
  values (
    p -> 'goal' ->> 'name',
    (p -> 'goal' ->> 'n')::smallint,
    coalesce(p -> 'goal' ->> 'category', 'other'),
    nullif(p -> 'goal' ->> 'sampleId', ''),
    g_start, g_end
  )
  returning id into gid;

  for sub in select value from jsonb_array_elements(p -> 'subs') loop
    insert into public.sub_goals (goal_id, name, start_date, end_date, sort)
    values (gid, sub ->> 'name', g_start, g_end, i)
    returning id into sid;
    sub_map := sub_map || jsonb_build_object(sub ->> 'id', sid);
    first_sub := coalesce(first_sub, sid);
    i := i + 1;
  end loop;

  i := 0;
  for ck in select value from jsonb_array_elements(coalesce(p -> 'checklists', '[]')) loop
    ck_days := array(select jsonb_array_elements_text(coalesce(ck -> 'days', '[]')));
    if cardinality(ck_days) = 0 then
      raise exception 'checklist % has no days', ck ->> 'name' using errcode = '22023';
    end if;
    insert into public.checklists (sub_goal_id, name, repeat, days, count, active_from, sort)
    values (
      coalesce((sub_map ->> (ck ->> 'sub'))::uuid, first_sub),
      ck ->> 'name', 'days', ck_days, cardinality(ck_days), first, i
    )
    returning id into cid;
    made := made + public.gen_auto_blocks(cid, first);
    i := i + 1;
  end loop;

  update public.profiles
     set onboarded_at = coalesce(onboarded_at, now()), first_date = first
   where id = uid;

  insert into public.events (name, props)
  values ('onboarding_complete', jsonb_build_object('checklists', i, 'blocks', made, 'sample', p -> 'goal' ->> 'sampleId'));

  return jsonb_build_object('next', 'today', 'goal', gid, 'blocks', made);
end;
$$;

-- 로그인 안 한 사람은 부를 수 없다
revoke execute on function public.gen_auto_blocks(uuid, date) from anon, public;
revoke execute on function public.complete_onboarding(jsonb) from anon, public;
grant execute on function public.gen_auto_blocks(uuid, date) to authenticated;
grant execute on function public.complete_onboarding(jsonb) to authenticated;
