-- 차곡 — ③ 주간 계획: 조회 · 놓기 · 옮기기 · 배치 취소 · 계획 확인
-- 모두 security invoker: 부른 사람의 권한(RLS)으로 돈다. 주 경계(p_from ~ p_to)는 Worker 가 계산해 넘긴다
-- 트레이 (가짜 서버 trayFor 와 같은 뜻):
--   tc-{체크리스트}  주 n회 몫 — 저장하지 않고 계산: 횟수 − 이 주에 놓은 count 칸
--   tr-{트레이 줄}   배치를 취소해 돌아온 것 (tray_entries reason = returned)
--   ty-{트레이 줄}   지난주 놓친 일을 넘긴 것 (tray_entries reason = carried · 「지난주에서 넘어옴」)
-- 칸이 트레이로 돌아가는 곳: count 칸 → 계산(자동) · carried 칸 → carried 줄 · 그 밖(auto · returned · moved) → returned 줄

-- 주간 계획에 보이는 칸 (오늘 화면과 같은 규칙 + 길이 · 출처)
create or replace function public.plan_blocks(p_from date, p_to date, p_today date)
returns table (
  id uuid, checklist_id uuid, date date, "time" text, len smallint, source text, created_at timestamptz,
  done boolean, state text, name text, goal_id uuid, n smallint, category text, sample_id text
)
language sql stable security invoker
set search_path = ''
as $$
  select b.id, b.checklist_id, b.date, to_char(b.time, 'HH24:MI'), b.len, b.source, b.created_at,
         b.done_at is not null,
         case when b.done_at is not null then 'done' when b.date < p_today then 'missed' else 'planned' end,
         c.name, g.id, g.color_n, g.category, g.sample_id
  from public.blocks b
  join public.checklists c on c.id = b.checklist_id and c.deleted_at is null
  join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
  join public.goals g on g.id = s.goal_id
  where b.deleted_at is null
    and b.date between p_from and p_to
    and b.date between g.start_date and g.end_date
    and coalesce(b.missed_action, '') not in ('moved', 'next-week')
$$;

-- 이 주의 트레이 — 지난 주는 비어 있다 (놓을 수 없다)
create or replace function public.week_tray(p_from date, p_to date, p_today date)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(e order by e ->> 'sort'), '[]')
  from (
    -- 주 n회 몫
    select jsonb_build_object(
             'id', 'tc-' || c.id, 'item', c.id, 'name', c.name, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id,
             'total', c.count, 'placed', p.placed, 'carried', false,
             'sort', '1' || to_char(g.created_at, 'YYYYMMDDHH24MISSUS') || lpad(c.sort::text, 3, '0')) as e
    from public.checklists c
    join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
    cross join lateral (
      select count(*)::int as placed from public.blocks b
       where b.checklist_id = c.id and b.source = 'count' and b.deleted_at is null and b.date between p_from and p_to
    ) p
    where p_to >= p_today
      and c.repeat = 'count' and c.deleted_at is null
      and c.active_from <= p_to
      and g.start_date <= p_to and g.end_date >= greatest(p_from, p_today)
      and p.placed < c.count
    union all
    -- 돌아온 것 · 넘어온 것
    select jsonb_build_object(
             'id', case t.reason when 'carried' then 'ty-' else 'tr-' end || t.id,
             'item', c.id, 'name', c.name, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id,
             'total', t.qty, 'placed', 0, 'carried', t.reason = 'carried',
             'sort', case t.reason when 'carried' then '0' else '2' end || to_char(t.created_at, 'YYYYMMDDHH24MISSUS'))
    from public.tray_entries t
    join public.checklists c on c.id = t.checklist_id and c.deleted_at is null
    join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
    where p_to >= p_today and t.week_start = p_from and t.qty > 0
      and g.end_date >= greatest(p_from, p_today)
  ) x;
$$;

-- GET /api/week-plan 응답 (가짜 서버 weekPlanApi 와 같은 모양)
create or replace function public.week_view(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  tray jsonb;
  blocks jsonb;
  days jsonb;
  goals jsonb;
  n_total int;
  n_done int;
  n_missed int;
  n_auto int;
  n_from_tray int;
  n_lists int;
  n_count_lists int;
  mode text;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 7 then
    raise exception 'bad week range' using errcode = '22023';
  end if;

  tray := public.week_tray(p_from, p_to, p_today);

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'item', checklist_id, 'name', name, 'n', n, 'category', category, 'sampleId', sample_id,
           'date', date, 'time', "time", 'len', len, 'state', state) order by date, "time" nulls last, created_at), '[]'),
         count(*), count(*) filter (where done), count(*) filter (where state = 'missed'),
         count(*) filter (where source = 'auto'), count(*) filter (where source <> 'auto')
    into blocks, n_total, n_done, n_missed, n_auto, n_from_tray
    from public.plan_blocks(p_from, p_to, p_today);

  with t as (select * from public.plan_blocks(p_from, p_to, p_today))
  select jsonb_agg(jsonb_build_object(
           'date', d::date,
           'weekday', (array['mon','tue','wed','thu','fri','sat','sun'])[extract(isodow from d)::int],
           'planned', (select count(*) from t where t.date = d::date),
           'done', (select count(*) from t where t.date = d::date and t.done),
           'cells', (select coalesce(jsonb_agg(jsonb_build_object('goal', t.n, 'state', t.state) order by t."time" nulls last, t.created_at), '[]')
                       from t where t.date = d::date)) order by d)
    into days
    from generate_series(p_from, p_to, interval '1 day') d;

  with t as (select * from public.plan_blocks(p_from, p_to, p_today))
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
           'done', x.done, 'total', x.total,
           'rate', case when x.total > 0 then round(x.done * 100.0 / x.total)::int end) order by g.created_at), '[]')
    into goals
    from public.goals g
    cross join lateral (select count(*) filter (where t.done) as done, count(*) as total from t where t.goal_id = g.id) x
    where g.start_date <= p_to and g.end_date >= p_from;

  -- 이 주에 걸친 목표의 살아 있는 체크리스트
  select count(*), count(*) filter (where c.repeat = 'count')
    into n_lists, n_count_lists
    from public.checklists c
    join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
   where c.deleted_at is null and c.active_from <= p_to and g.start_date <= p_to and g.end_date >= p_from;

  -- 화면 모드: 놓을 것이 아무것도 없음(empty) · 요일 지정만 있어 놓을 것 없음(auto-only) · 새 주라 아직 아무것도 놓지 않음(fresh-week)
  mode := case
    when n_lists = 0 and n_total = 0 then 'empty'
    when jsonb_array_length(tray) = 0 and n_count_lists = 0 and n_from_tray = 0 then 'auto-only'
    -- 배치를 취소해 돌아온 것(tr-)이 있으면 이미 손댄 주다 — 새 주 안내를 띄우지 않는다
    when jsonb_array_length(tray) > 0 and n_from_tray = 0 and p_to >= p_today
         and not exists (select 1 from jsonb_array_elements(tray) e where e ->> 'id' like 'tr-%') then 'fresh-week'
    else 'default'
  end;

  return jsonb_build_object(
    'today', p_today,
    'weekStart', p_from,
    'days', days,
    'blocks', blocks,
    'tray', tray,
    'trayAll', jsonb_array_length(tray),
    'planConfirmed', exists (select 1 from public.week_confirms w where w.week_start = p_from),
    'mode', mode,
    'daysLeft', (select count(*) from generate_series(p_from, p_to, interval '1 day') d where d::date >= p_today),
    'autoCount', n_auto,
    'summary', jsonb_build_object('total', n_total, 'done', n_done, 'missed', n_missed, 'goals', goals)
  );
end;
$$;

-- 빈 시간 고르기 (가짜 서버와 같은 순서 · 다 찼으면 시간 미정)
create or replace function public.free_slot(p_date date)
returns time
language sql stable security invoker
set search_path = ''
as $$
  select s.t from unnest(array['20:00', '18:00', '12:00', '09:00', '17:00']::time[]) with ordinality as s(t, i)
   where not exists (select 1 from public.blocks b where b.date = p_date and b.deleted_at is null and b.time = s.t
                       and coalesce(b.missed_action, '') not in ('moved', 'next-week'))
   order by s.i limit 1
$$;

-- POST /api/week-plan/place — 트레이 항목을 고른 날들에 놓는다. 돌려주는 값 { ids } (고른 날 순서)
create or replace function public.week_place(p_tray text, p_item uuid, p_dates date[], p_time time, p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  kind text := left(p_tray, 3);
  ref uuid;
  src text;
  c record;
  te record;
  placed int;
  d date;
  bid uuid;
  ids jsonb := '[]';
begin
  if p_dates is null or cardinality(p_dates) = 0 or cardinality(p_dates) > 7
     or cardinality(p_dates) <> (select count(distinct x) from unnest(p_dates) x) then
    raise exception 'pick one or more different days' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(p_dates) x where x < p_today or x < p_from or x > p_to) then
    raise exception 'days must be in this week and not past' using errcode = '22023';
  end if;
  begin
    ref := substr(p_tray, 4)::uuid;
  exception when others then
    raise exception 'bad tray id' using errcode = '22023';
  end;

  select ck.id, ck.repeat, ck.count, ck.active_from, g.start_date, g.end_date into c
    from public.checklists ck
    join public.sub_goals s on s.id = ck.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
   where ck.id = p_item and ck.deleted_at is null;
  if c.id is null then
    raise exception 'checklist not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from unnest(p_dates) x where x < c.start_date or x > c.end_date) then
    raise exception 'outside goal period' using errcode = '22023';
  end if;

  if kind = 'tc-' then
    if ref <> p_item or c.repeat <> 'count' then
      raise exception 'tray does not match' using errcode = '22023';
    end if;
    select count(*) into placed from public.blocks b
     where b.checklist_id = p_item and b.source = 'count' and b.deleted_at is null and b.date between p_from and p_to;
    if placed + cardinality(p_dates) > c.count then
      raise exception 'more than weekly count' using errcode = '22023';
    end if;
    src := 'count';
  elsif kind in ('tr-', 'ty-') then
    select t.id, t.qty, t.checklist_id into te from public.tray_entries t
     where t.id = ref and t.week_start = p_from and t.reason = case kind when 'ty-' then 'carried' else 'returned' end;
    if te.id is null then
      raise exception 'tray entry not found' using errcode = 'P0002';
    end if;
    if te.checklist_id <> p_item or te.qty < cardinality(p_dates) then
      raise exception 'tray does not match' using errcode = '22023';
    end if;
    update public.tray_entries set qty = qty - cardinality(p_dates) where id = te.id;
    delete from public.tray_entries where id = te.id and qty = 0;
    src := case kind when 'ty-' then 'carried' else 'returned' end;
  else
    raise exception 'bad tray id' using errcode = '22023';
  end if;

  foreach d in array p_dates loop
    insert into public.blocks (checklist_id, date, time, source)
    values (p_item, d, coalesce(p_time, public.free_slot(d)), src)
    returning id into bid;
    ids := ids || to_jsonb(bid);
  end loop;
  insert into public.events (name, props) values ('place', jsonb_build_object('n', cardinality(p_dates), 'source', src, 'timed', p_time is not null));
  return jsonb_build_object('ids', ids);
end;
$$;

-- POST /api/week-plan/move — 칸을 같은 주 다른 날로 (undo: 원래 날로 되돌리기)
create or replace function public.week_move(p_block uuid, p_date date, p_undo boolean, p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  b record;
begin
  select x.id, x.date, x.prev_date, x.done_at into b from public.blocks x where x.id = p_block and x.deleted_at is null;
  if b.id is null then
    raise exception 'block not found' using errcode = 'P0002';
  end if;
  if p_date is null or p_date < p_from or p_date > p_to then
    raise exception 'day must be in this week' using errcode = '22023';
  end if;
  if p_undo then
    update public.blocks set date = p_date, prev_date = null where id = b.id;
  else
    if p_date < p_today or b.date < p_today or b.date < p_from or b.date > p_to or b.done_at is not null then
      raise exception 'cannot move past, done or other-week block' using errcode = '22023';
    end if;
    update public.blocks set prev_date = b.date, date = p_date where id = b.id;
  end if;
  return jsonb_build_object('id', b.id);
end;
$$;

-- POST /api/week-plan/unplace — 칸을 빼서 트레이로 (undo: 다시 놓기)
create or replace function public.week_unplace(p_block uuid, p_undo boolean, p_week date, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  b record;
  why text;
  te uuid;
begin
  select x.id, x.checklist_id, x.date, x.source, x.done_at, x.deleted_at into b from public.blocks x where x.id = p_block;
  if b.id is null or (p_undo and b.deleted_at is null) or (not p_undo and b.deleted_at is not null) then
    raise exception 'block not found' using errcode = 'P0002';
  end if;
  if b.date < p_today then
    raise exception 'cannot change past block' using errcode = '22023';
  end if;
  why := case b.source when 'count' then null when 'carried' then 'carried' else 'returned' end;

  if not p_undo then
    if b.done_at is not null then
      raise exception 'cannot unplace done block' using errcode = '22023';
    end if;
    update public.blocks set deleted_at = now() where id = b.id;
    if why is not null then
      select t.id into te from public.tray_entries t
       where t.week_start = p_week and t.checklist_id = b.checklist_id and t.reason = why limit 1;
      if te is null then
        insert into public.tray_entries (week_start, checklist_id, reason, qty) values (p_week, b.checklist_id, why, 1);
      else
        update public.tray_entries set qty = qty + 1 where id = te;
      end if;
    end if;
  else
    if why is not null then
      select t.id into te from public.tray_entries t
       where t.week_start = p_week and t.checklist_id = b.checklist_id and t.reason = why and t.qty > 0 limit 1;
      if te is null then
        raise exception 'already placed again' using errcode = '22023';
      end if;
      update public.tray_entries set qty = qty - 1 where id = te;
      delete from public.tray_entries where id = te and qty = 0;
    end if;
    update public.blocks set deleted_at = null where id = b.id;
  end if;
  return jsonb_build_object('id', b.id);
end;
$$;

-- POST /api/week-plan/confirm — 「이번 주 계획 확인」 (두 번 눌러도 한 번)
create or replace function public.week_confirm(p_week date)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
begin
  insert into public.week_confirms (week_start) values (p_week) on conflict do nothing;
  if found then
    insert into public.events (name, props) values ('plan_confirm', jsonb_build_object('week', p_week));
  end if;
  return '{}'::jsonb;
end;
$$;

revoke execute on function public.plan_blocks(date, date, date) from anon, public;
revoke execute on function public.week_tray(date, date, date) from anon, public;
revoke execute on function public.week_view(date, date, date) from anon, public;
revoke execute on function public.free_slot(date) from anon, public;
revoke execute on function public.week_place(text, uuid, date[], time, date, date, date) from anon, public;
revoke execute on function public.week_move(uuid, date, boolean, date, date, date) from anon, public;
revoke execute on function public.week_unplace(uuid, boolean, date, date) from anon, public;
revoke execute on function public.week_confirm(date) from anon, public;
grant execute on function public.plan_blocks(date, date, date) to authenticated;
grant execute on function public.week_tray(date, date, date) to authenticated;
grant execute on function public.week_view(date, date, date) to authenticated;
grant execute on function public.free_slot(date) to authenticated;
grant execute on function public.week_place(text, uuid, date[], time, date, date, date) to authenticated;
grant execute on function public.week_move(uuid, date, boolean, date, date, date) to authenticated;
grant execute on function public.week_unplace(uuid, boolean, date, date) to authenticated;
grant execute on function public.week_confirm(date) to authenticated;
