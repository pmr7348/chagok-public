-- 차곡 — ⑨ 전체 QA 개선 (2026-12-27 · design/05-review/qa/2026-12-27/수정-계획.md)
-- ① 하위 기간은 상위 기간 안에서만 — 체크리스트 기간 저장 · 세부목표 · 체크리스트 기간대로 칸을 만든다 (C-01 · 02 · 03 · 12)
-- ② 기간 밖에는 놓기 · 옮기기 불가 (B-02) · 시간만 바꾸기 (B-04) · 시간을 안 고르면 시간 미정 (B-05)
-- ③ 주 첫날에는 지난주 놓친 일도 보인다 (D-01) · 놓친 일은 칸 id 로 처리 (B-03)
-- ④ 응답에 목표 id · 기간 · 시간 · 놓친 일 목록 추가 (A-17 · B-22 · B-30)
-- 먼저 이 파일을 실행하고 그다음 Worker 를 배포한다 (새 인자는 모두 기본값이 있어 옛 Worker 도 그대로 돈다).
-- 다시 붙여 넣어 실행해도 된다. 이미 있는 칸 · 기록은 바꾸지 않는다.

-- 비어 있으면 세부목표 기간을 그대로 따른다
alter table public.checklists add column if not exists start_date date;
alter table public.checklists add column if not exists end_date date;
alter table public.checklists drop constraint if exists checklists_period_order;
alter table public.checklists add constraint checklists_period_order check (start_date is null or end_date is null or end_date >= start_date);

-- 체크리스트가 놓일 수 있는 첫날 ~ 끝날 = 목표 · 세부목표 · 체크리스트 기간이 겹치는 부분 (겹치지 않으면 f > t)
create or replace function public.checklist_window(p_checklist uuid)
returns table (f date, t date)
language sql stable security invoker
set search_path = ''
as $$
  select greatest(g.start_date, s.start_date, coalesce(c.start_date, s.start_date)),
         least(g.end_date, s.end_date, coalesce(c.end_date, s.end_date))
  from public.checklists c
  join public.sub_goals s on s.id = c.sub_goal_id
  join public.goals g on g.id = s.goal_id
  where c.id = p_checklist
$$;

-- 요일 고정 칸 만들기 — 목표 기간이 아니라 놓일 수 있는 기간 안에서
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
  cross join lateral public.checklist_window(c.id) w
  cross join lateral (
    select greatest(p_from, c.active_from, w.f) + i as d
    from generate_series(0, w.t - greatest(p_from, c.active_from, w.f)) as i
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

-- 기간 · 요일이 바뀐 뒤 앞으로의 칸 맞추기 — 자동 칸은 규칙대로 · 직접 놓은 칸은 기간 밖만 뺀다 (지난 기록 · 완료한 칸은 그대로)
create or replace function public.resync_auto_blocks(p_checklist uuid, p_today date)
returns integer
language plpgsql security invoker
set search_path = ''
as $$
begin
  delete from public.blocks b
   using public.checklists c, public.checklist_window(p_checklist) w
   where b.checklist_id = p_checklist
     and c.id = b.checklist_id
     and b.date >= p_today
     and b.done_at is null and b.deleted_at is null and b.missed_action is null
     and (b.date < w.f or b.date > w.t
          or (b.source = 'auto' and (c.repeat <> 'days'
          or not ((array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])[extract(isodow from b.auto_date)::int] = any (c.days))
          or b.auto_date < greatest(c.active_from, w.f) or b.auto_date > w.t)));
  return public.gen_auto_blocks(p_checklist, p_today);
end;
$$;

-- 목표 상세 — 체크리스트에 기간
create or replace function public.goal_detail(p_goal uuid, p_today date default public.kst_today())
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  g record;
  upto date;
  tot int;
  dn int;
  subs jsonb;
begin
  select * into g from public.goals where id = p_goal;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  upto := least(g.end_date, p_today);

  select count(*), count(*) filter (where b.done) into tot, dn
    from public.live_blocks(g.start_date, upto, p_today) b where b.goal_id = g.id;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'name', s.name, 'start', s.start_date, 'end', s.end_date,
           'rate', (select case when count(*) > 0 then round(count(*) filter (where b.done) * 100.0 / count(*))::int end
                      from public.live_blocks(s.start_date, least(s.end_date, p_today), p_today) b
                      join public.checklists c on c.id = b.checklist_id
                     where c.sub_goal_id = s.id),
           'checklists', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'days', to_jsonb(c.days), 'count', c.count,
                                                              'start', coalesce(c.start_date, s.start_date), 'end', coalesce(c.end_date, s.end_date))
                                           order by c.sort, c.created_at), '[]')
                            from public.checklists c where c.sub_goal_id = s.id and c.deleted_at is null))
         order by s.sort, s.created_at), '[]')
    into subs
    from public.sub_goals s where s.goal_id = g.id and s.deleted_at is null;

  return jsonb_build_object(
    'goal', jsonb_build_object('id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
                               'start', g.start_date, 'end', g.end_date,
                               'rate', case when tot > 0 then round(dn * 100.0 / tot)::int end),
    'subGoals', subs,
    'counts', jsonb_build_object(
      'sub', jsonb_array_length(subs),
      'check', (select coalesce(sum(jsonb_array_length(x -> 'checklists')), 0)::int from jsonb_array_elements(subs) x),
      'log', case when upto < g.start_date then 0 else dn end)
  );
end;
$$;

-- 세부목표 기간이 바뀐 뒤 — 체크리스트 기간을 그 안으로 줄이고(겹치지 않으면 세부목표를 따름) 앞으로의 칸을 맞춘다
create or replace function public.fit_checklists(p_sub uuid, p_today date)
returns void
language plpgsql security invoker
set search_path = ''
as $$
declare
  ck record;
begin
  for ck in
    select c.id, c.start_date as cs, c.end_date as ce, c.deleted_at, greatest(c.start_date, s.start_date) as ns, least(c.end_date, s.end_date) as ne
      from public.checklists c join public.sub_goals s on s.id = c.sub_goal_id where s.id = p_sub
  loop
    if ck.cs is not null and ck.ce is not null then
      update public.checklists
         set start_date = case when ck.ns <= ck.ne then ck.ns end, end_date = case when ck.ns <= ck.ne then ck.ne end
       where id = ck.id;
    end if;
    if ck.deleted_at is null then
      perform public.resync_auto_blocks(ck.id, p_today);
    end if;
  end loop;
end;
$$;

-- 목표 고치기 — 기간을 바꾸면 하위 기간도 함께
create or replace function public.goal_update(p_goal uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  g record;
  s record;
  ns date;
  ne date;
  ss date;
  se date;
begin
  select * into g from public.goals where id = p_goal for update;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  ns := coalesce((p ->> 'start')::date, g.start_date);
  ne := coalesce((p ->> 'end')::date, g.end_date);
  if ne <> g.end_date and ne < p_today then
    raise exception 'goal end must be today or later' using errcode = '22023';
  end if;
  update public.goals set
    name = btrim(p ->> 'name'),
    color_n = coalesce((p ->> 'n')::smallint, color_n),
    category = coalesce(p ->> 'category', category),
    sample_id = case when p ->> 'category' is not null and p ->> 'category' <> category then null else sample_id end,
    start_date = ns,
    end_date = ne
  where id = p_goal;

  if ns <> g.start_date or ne <> g.end_date then
    -- 목표 기간 끝에 맞춰 둔 세부목표는 함께 늘고 줄며, 안쪽에 둔 것은 넘치는 만큼만 줄인다
    for s in select * from public.sub_goals where goal_id = p_goal loop
      ss := case when s.start_date = g.start_date then ns else greatest(s.start_date, ns) end;
      se := case when s.end_date = g.end_date then ne else least(s.end_date, ne) end;
      if ss > se then
        ss := ns;
        se := ne;
      end if;
      update public.sub_goals set start_date = ss, end_date = se where id = s.id;
      if s.deleted_at is null then
        perform public.fit_checklists(s.id, p_today);
      end if;
    end loop;
  end if;
  return '{}'::jsonb;
end;
$$;

-- 세부목표 만들기 — 목표 기간 안에서만
create or replace function public.sub_goal_create(p_goal uuid, p jsonb)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  g record;
  sid uuid;
begin
  select * into g from public.goals where id = p_goal;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  if coalesce((p ->> 'start')::date, g.start_date) < g.start_date or coalesce((p ->> 'end')::date, g.end_date) > g.end_date then
    raise exception 'outside goal period' using errcode = '22023';
  end if;
  insert into public.sub_goals (goal_id, name, start_date, end_date, sort)
  values (g.id, btrim(p ->> 'name'),
          coalesce((p ->> 'start')::date, g.start_date), coalesce((p ->> 'end')::date, g.end_date),
          (select coalesce(max(sort), -1) + 1 from public.sub_goals where goal_id = g.id))
  returning id into sid;
  return jsonb_build_object('id', sid);
end;
$$;

drop function if exists public.sub_goal_update(uuid, jsonb);

-- 세부목표 고치기 — 바꾼 기간은 목표 기간 안이어야 하고, 앞으로의 칸이 새 기간을 따른다
create or replace function public.sub_goal_update(p_sub uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  s record;
  ns date;
  ne date;
begin
  select x.*, g.start_date as gs, g.end_date as ge into s
    from public.sub_goals x join public.goals g on g.id = x.goal_id where x.id = p_sub and x.deleted_at is null;
  if s.id is null then
    raise exception 'sub goal not found' using errcode = 'P0002';
  end if;
  ns := coalesce((p ->> 'start')::date, s.start_date);
  ne := coalesce((p ->> 'end')::date, s.end_date);
  -- 옛 데이터(이미 밖에 있는 기간)의 이름만 고치는 것은 막지 않는다
  if (ns <> s.start_date or ne <> s.end_date) and (ns < s.gs or ne > s.ge) then
    raise exception 'outside goal period' using errcode = '22023';
  end if;
  update public.sub_goals set name = btrim(p ->> 'name'), start_date = ns, end_date = ne where id = p_sub;
  if ns <> s.start_date or ne <> s.end_date then
    perform public.fit_checklists(p_sub, p_today);
  end if;
  return '{}'::jsonb;
end;
$$;

-- 체크리스트 기간 확인 — 세부목표와 같으면 비워 둔다(세부목표를 따름) · 밖이면 거절
create or replace function public.checklist_period(p_sub uuid, p jsonb)
returns table (f date, t date)
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  s record;
begin
  select start_date, end_date into s from public.sub_goals where id = p_sub;
  f := (p ->> 'start')::date;
  t := (p ->> 'end')::date;
  if f is null or t is null or (f = s.start_date and t = s.end_date) then
    f := null;
    t := null;
  elsif t < f or f < s.start_date or t > s.end_date then
    raise exception 'outside sub goal period' using errcode = '22023';
  end if;
  return next;
end;
$$;

-- 체크리스트 만들기 · 고치기 — 기간 저장
create or replace function public.checklist_create(p_sub uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  ds text[] := public.norm_days(p -> 'days');
  rep text := p ->> 'repeat';
  cid uuid;
  w record;
begin
  if not exists (select 1 from public.sub_goals where id = p_sub and deleted_at is null) then
    raise exception 'sub goal not found' using errcode = 'P0002';
  end if;
  select * into w from public.checklist_period(p_sub, p);
  insert into public.checklists (sub_goal_id, name, repeat, days, count, start_date, end_date, active_from, sort)
  values (p_sub, btrim(p ->> 'name'), rep,
          case when rep = 'days' then ds else '{}' end,
          case when rep = 'days' then cardinality(ds) else (p ->> 'count')::smallint end,
          w.f, w.t,
          p_today,
          (select coalesce(max(sort), -1) + 1 from public.checklists where sub_goal_id = p_sub))
  returning id into cid;
  perform public.gen_auto_blocks(cid, p_today);
  return jsonb_build_object('id', cid);
end;
$$;

create or replace function public.checklist_update(p_checklist uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  ds text[] := public.norm_days(p -> 'days');
  rep text := p ->> 'repeat';
  sid uuid;
  w record;
begin
  select sub_goal_id into sid from public.checklists where id = p_checklist and deleted_at is null;
  if sid is null then
    raise exception 'checklist not found' using errcode = 'P0002';
  end if;
  if p ->> 'start' is not null and p ->> 'end' is not null then
    select * into w from public.checklist_period(sid, p);
    update public.checklists set start_date = w.f, end_date = w.t where id = p_checklist;
  end if;
  update public.checklists set
    name = btrim(p ->> 'name'),
    repeat = rep,
    days = case when rep = 'days' then ds else '{}' end,
    count = case when rep = 'days' then cardinality(ds) else (p ->> 'count')::smallint end
  where id = p_checklist and deleted_at is null;
  if not found then
    raise exception 'checklist not found' using errcode = 'P0002';
  end if;
  perform public.resync_auto_blocks(p_checklist, p_today);
  return '{}'::jsonb;
end;
$$;

drop function if exists public.today_view(date, date, date, date, date);

-- 오늘 — 목표 id · 놓친 일의 옮길 수 있는 기간(from · to) · 주 첫날이면 지난주 놓친 일까지 (p_missed_from)
create or replace function public.today_view(p_date date, p_from date, p_to date, p_today date default public.kst_today(), p_first_to date default null, p_missed_from date default null)
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  first date;
  items jsonb;
  missed jsonb;
  week jsonb;
  goals jsonb;
  n_total int;
  n_done int;
begin
  if p_date is null or p_from is null or p_to is null or p_date not between p_from and p_to or p_to - p_from > 7 then
    raise exception 'bad week range' using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'item', checklist_id, 'goalId', goal_id, 'name', name, 'n', n, 'category', category, 'sampleId', sample_id,
           'time', "time", 'done', done) order by "time" nulls last, created_at), '[]'),
         count(*), count(*) filter (where done)
    into items, n_total, n_done
    from public.live_blocks(p_from, p_to, p_today) where date = p_date;

  -- 놓친 일은 오늘을 볼 때만 · 이번 주 지난 날 · 아직 처리하지 않은 것
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'item', checklist_id, 'goalId', goal_id, 'name', name, 'n', n, 'category', category, 'sampleId', sample_id,
           'date', date, 'time', "time", 'from', w.f, 'to', w.t) order by date, "time" nulls last, created_at), '[]')
    into missed
    from public.live_blocks(least(coalesce(p_missed_from, p_from), p_from), p_to, p_today)
    cross join lateral public.checklist_window(checklist_id) w -- 옮길 수 있는 기간(화면이 안 되는 날을 미리 막는다)
   where p_date = p_today and state = 'missed' and missed_action is null;

  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select jsonb_agg(jsonb_build_object(
           'date', d::date,
           'weekday', (array['mon','tue','wed','thu','fri','sat','sun'])[extract(isodow from d)::int],
           'planned', (select count(*) from t where t.date = d::date),
           'done', (select count(*) from t where t.date = d::date and t.done),
           'cells', (select coalesce(jsonb_agg(jsonb_build_object('goal', t.n, 'state', t.state) order by t."time" nulls last, t.created_at), '[]')
                       from t where t.date = d::date)) order by d)
    into week
    from generate_series(p_from, p_to, interval '1 day') d;

  -- 목표별 이번 주 (기간이 이 주와 겹치는 목표)
  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
           'done', x.done, 'total', x.total,
           'rate', case when x.total > 0 then round(x.done * 100.0 / x.total)::int end) order by g.created_at), '[]')
    into goals
    from public.goals g
    cross join lateral (select count(*) filter (where t.done) as done, count(*) as total from t where t.goal_id = g.id) x
    where g.start_date <= p_to and g.end_date >= p_from;

  select p.first_date into first from public.profiles p where p.id = auth.uid();

  return jsonb_build_object(
    'today', p_today,
    'date', p_date,
    'weekDays', week,
    'summary', jsonb_build_object('total', n_total, 'done', n_done,
                                  'rate', case when n_total > 0 then round(n_done * 100.0 / n_total)::int end),
    'items', items,
    'missed', missed,
    'goals', goals,
    'notStarted', case when first is not null and first > p_today and p_first_to is not null then
      jsonb_build_object('firstDate', first,
                         'count', (select count(*) from public.live_blocks(first, p_first_to, p_today)))
    end
  );
end;
$$;

drop function if exists public.today_missed(date, uuid, text, date, date, date);

-- 놓친 일 — 칸 id 로 고르기 · 기간 밖으로는 옮기지 않는다
create or replace function public.today_missed(p_date date, p_checklist uuid, p_action text, p_target date default null, p_next_week date default null, p_today date default public.kst_today(), p_block uuid default null)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  b record;
  w record;
begin
  if p_date >= p_today then
    raise exception 'not a past day' using errcode = '22023';
  end if;

  if p_action = 'undo' then
    select x.id, x.missed_action into b
      from public.blocks x
     where x.checklist_id = p_checklist and x.date = p_date and x.deleted_at is null and x.missed_action is not null
       and (p_block is null or x.id = p_block)
     order by x.created_at desc
     limit 1;
    if b.id is null then
      return jsonb_build_object('id', null); -- 되돌릴 것이 없으면 그대로 성공
    end if;
    if b.missed_action = 'done' then
      update public.blocks set done_at = null where id = b.id;
    elsif b.missed_action = 'moved' then
      delete from public.blocks where from_block = b.id and source = 'moved';
    elsif b.missed_action = 'next-week' then
      delete from public.tray_entries where from_block = b.id and reason = 'carried';
    end if;
    update public.blocks set missed_action = null where id = b.id;
    return jsonb_build_object('id', b.id);
  end if;

  if p_action not in ('done', 'move', 'next-week') then
    raise exception 'bad action' using errcode = '22023';
  end if;

  select x.id into b
    from public.live_blocks(p_date, p_date, p_today) x
   where x.checklist_id = p_checklist and x.state = 'missed' and x.missed_action is null
     and (p_block is null or x.id = p_block)
   order by x."time" nulls last, x.created_at
   limit 1;
  if b.id is null then
    raise exception 'missed block not found' using errcode = 'P0002';
  end if;

  select * into w from public.checklist_window(p_checklist);
  if p_action = 'done' then
    update public.blocks set done_at = now(), missed_action = 'done' where id = b.id;
  elsif p_action = 'move' then
    if p_target is null or p_target < p_today then
      raise exception 'move target must be today or later' using errcode = '22023';
    end if;
    if p_target < w.f or p_target > w.t then
      raise exception 'outside period' using errcode = '22023';
    end if;
    update public.blocks set missed_action = 'moved' where id = b.id;
    insert into public.blocks (checklist_id, date, source, from_block) values (p_checklist, p_target, 'moved', b.id);
  else
    if p_next_week is null or p_next_week <= p_today then
      raise exception 'next week start required' using errcode = '22023';
    end if;
    if p_next_week > w.t then
      raise exception 'period ends before next week' using errcode = '22023';
    end if;
    update public.blocks set missed_action = 'next-week' where id = b.id;
    insert into public.tray_entries (week_start, checklist_id, reason, qty, from_block) values (p_next_week, p_checklist, 'carried', 1, b.id);
  end if;
  return jsonb_build_object('id', b.id);
end;
$$;

-- 트레이 — 놓일 수 있는 기간이 이 주에 남아 있는 것만 · 응답에 기간
create or replace function public.week_tray(p_from date, p_to date, p_today date)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(e order by e ->> 'sort'), '[]')
  from (
    -- 주 n회 몫
    select jsonb_build_object(
             'id', 'tc-' || c.id, 'item', c.id, 'goalId', g.id, 'from', w.f, 'to', w.t, 'name', c.name, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id,
             'total', c.count, 'placed', p.placed, 'carried', false,
             'sort', '1' || to_char(g.created_at, 'YYYYMMDDHH24MISSUS') || lpad(c.sort::text, 3, '0')) as e
    from public.checklists c
    join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
    cross join lateral public.checklist_window(c.id) w
    cross join lateral (
      select count(*)::int as placed from public.blocks b
       where b.checklist_id = c.id and b.source = 'count' and b.deleted_at is null and b.date between p_from and p_to
    ) p
    where p_to >= p_today
      and c.repeat = 'count' and c.deleted_at is null
      and c.active_from <= p_to
      and w.f <= w.t and w.f <= p_to and w.t >= greatest(p_from, p_today)
      and p.placed < c.count
    union all
    -- 돌아온 것 · 넘어온 것
    select jsonb_build_object(
             'id', case t.reason when 'carried' then 'ty-' else 'tr-' end || t.id,
             'item', c.id, 'goalId', g.id, 'from', w.f, 'to', w.t, 'name', c.name, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id,
             'total', t.qty, 'placed', 0, 'carried', t.reason = 'carried',
             'sort', case t.reason when 'carried' then '0' else '2' end || to_char(t.created_at, 'YYYYMMDDHH24MISSUS'))
    from public.tray_entries t
    join public.checklists c on c.id = t.checklist_id and c.deleted_at is null
    join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
    join public.goals g on g.id = s.goal_id
    cross join lateral public.checklist_window(c.id) w
    where p_to >= p_today and t.week_start = p_from and t.qty > 0
      and w.f <= w.t and w.f <= p_to and w.t >= greatest(p_from, p_today)
  ) x;
$$;

-- 주간 계획 — 칸마다 목표 id · 기간 · 자동 여부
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
  n_manual int;
  n_lists int;
  n_count_lists int;
  mode text;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 7 then
    raise exception 'bad week range' using errcode = '22023';
  end if;

  tray := public.week_tray(p_from, p_to, p_today);

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', p.id, 'item', p.checklist_id, 'goalId', p.goal_id, 'from', w.f, 'to', w.t,
           'auto', p.source = 'auto' and b.prev_date is null,
           'name', p.name, 'n', p.n, 'category', p.category, 'sampleId', p.sample_id,
           'date', p.date, 'time', p."time", 'len', p.len, 'state', p.state) order by p.date, p."time" nulls last, p.created_at), '[]'),
         count(*), count(*) filter (where p.done), count(*) filter (where p.state = 'missed'),
         count(*) filter (where p.source = 'auto'), count(*) filter (where p.source <> 'auto'),
         count(*) filter (where p.source <> 'auto' or b.prev_date is not null)
    into blocks, n_total, n_done, n_missed, n_auto, n_from_tray, n_manual
    from public.plan_blocks(p_from, p_to, p_today) p
    join public.blocks b on b.id = p.id
    cross join lateral public.checklist_window(p.checklist_id) w;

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
    'manualCount', n_manual,
    'summary', jsonb_build_object('total', n_total, 'done', n_done, 'missed', n_missed, 'goals', goals)
  );
end;
$$;

-- 놓기 — 시간을 안 고르면 시간 미정 그대로 (빈 시간을 대신 골라 넣지 않는다)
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

  select ck.id, ck.repeat, ck.count, ck.active_from, w.f as start_date, w.t as end_date into c
    from public.checklists ck
    join public.sub_goals s on s.id = ck.sub_goal_id and s.deleted_at is null
    cross join lateral public.checklist_window(ck.id) w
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
    values (p_item, d, p_time, src)
    returning id into bid;
    ids := ids || to_jsonb(bid);
  end loop;
  insert into public.events (name, props) values ('place', jsonb_build_object('n', cardinality(p_dates), 'source', src, 'timed', p_time is not null));
  return jsonb_build_object('ids', ids);
end;
$$;

drop function if exists public.week_move(uuid, date, boolean, date, date, date);

-- 옮기기 — 다른 날로 · 시간만 · 둘 다 (p_set_time 이 참일 때만 시간을 바꾼다 · p_time null = 시간 미정)
create or replace function public.week_move(p_block uuid, p_date date, p_undo boolean, p_from date, p_to date, p_today date default public.kst_today(), p_set_time boolean default false, p_time time default null)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  b record;
begin
  select x.id, x.date, x.done_at, w.f, w.t into b
    from public.blocks x cross join lateral public.checklist_window(x.checklist_id) w
   where x.id = p_block and x.deleted_at is null;
  if b.id is null then
    raise exception 'block not found' using errcode = 'P0002';
  end if;
  if p_date is null or p_date < p_from or p_date > p_to then
    raise exception 'day must be in this week' using errcode = '22023';
  end if;
  if p_undo then
    update public.blocks set date = p_date, prev_date = null, time = case when p_set_time then p_time else time end where id = b.id;
  else
    if p_date < p_today or b.date < p_today or b.date < p_from or b.date > p_to or b.done_at is not null then
      raise exception 'cannot move past, done or other-week block' using errcode = '22023';
    end if;
    if p_date <> b.date and (p_date < b.f or p_date > b.t) then
      raise exception 'outside period' using errcode = '22023';
    end if;
    update public.blocks
       set prev_date = case when p_date <> b.date then b.date else prev_date end,
           date = p_date,
           time = case when p_set_time then p_time else time end
     where id = b.id;
  end if;
  return jsonb_build_object('id', b.id);
end;
$$;

-- 월간 — 할 일에 시간
create or replace function public.month_days(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select coalesce(jsonb_object_agg(d::date, jsonb_build_object(
           'cells', (select coalesce(jsonb_agg(jsonb_build_object('goal', t.n, 'state', t.state) order by t."time" nulls last, t.created_at), '[]')
                       from t where t.date = d::date),
           'rate', (select case when count(*) > 0 then round(count(*) filter (where t.done) * 100.0 / count(*))::int end
                      from t where t.date = d::date),
           'items', (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'time', t."time", 'n', t.n, 'category', t.category, 'sampleId', t.sample_id, 'done', t.done)
                                     order by t."time" nulls last, t.created_at), '[]')
                       from t where t.date = d::date))), '{}')
  from generate_series(p_from, p_to, interval '1 day') d
  where p_to - p_from <= 62
$$;

-- 돌아보기 — 놓친 일 목록 (날짜 · 시간순)
create or replace function public.review_week(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  bars jsonb;
  goals jsonb;
  missed jsonb;
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 7 then
    raise exception 'bad week range' using errcode = '22023';
  end if;

  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select jsonb_agg(jsonb_build_object(
           'date', d::date,
           'weekday', (array['mon','tue','wed','thu','fri','sat','sun'])[extract(isodow from d)::int],
           'rate', x.rate, 'done', x.done, 'total', x.total, 'cells', x.cells) order by d)
    into bars
    from generate_series(p_from, p_to, interval '1 day') d
    cross join lateral (
      select count(*) filter (where t.done) as done, count(*) as total,
             case when count(*) > 0 then round(count(*) filter (where t.done) * 100.0 / count(*))::int end as rate,
             coalesce(jsonb_agg(jsonb_build_object('goal', t.n, 'state', t.state) order by t."time" nulls last, t.created_at)
                      filter (where t.id is not null), '[]') as cells
      from t where t.date = d::date) x;

  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
           'done', x.done, 'total', x.total,
           'rate', case when x.total > 0 then round(x.done * 100.0 / x.total)::int end) order by g.created_at, g.id), '[]')
    into goals
    from public.goals g
    cross join lateral (select count(*) filter (where t.done) as done, count(*) as total from t where t.goal_id = g.id) x
    where g.start_date <= p_to and g.end_date >= p_from;

  select coalesce(jsonb_agg(jsonb_build_object('date', t.date, 'name', t.name, 'n', t.n, 'category', t.category, 'sampleId', t.sample_id, 'time', t."time")
                            order by t.date, t."time" nulls last, t.created_at), '[]')
    into missed
    from public.live_blocks(p_from, p_to, p_today) t where t.state = 'missed';

  return jsonb_build_object('bars', bars, 'goals', goals, 'missedItems', missed);
end;
$$;

-- 로그인 안 한 사람은 부를 수 없다
revoke execute on function public.checklist_window(uuid) from anon, public;
revoke execute on function public.fit_checklists(uuid, date) from anon, public;
revoke execute on function public.checklist_period(uuid, jsonb) from anon, public;
revoke execute on function public.sub_goal_update(uuid, jsonb, date) from anon, public;
revoke execute on function public.today_view(date, date, date, date, date, date) from anon, public;
revoke execute on function public.today_missed(date, uuid, text, date, date, date, uuid) from anon, public;
revoke execute on function public.week_move(uuid, date, boolean, date, date, date, boolean, time) from anon, public;
grant execute on function public.checklist_window(uuid) to authenticated;
grant execute on function public.fit_checklists(uuid, date) to authenticated;
grant execute on function public.checklist_period(uuid, jsonb) to authenticated;
grant execute on function public.sub_goal_update(uuid, jsonb, date) to authenticated;
grant execute on function public.today_view(date, date, date, date, date, date) to authenticated;
grant execute on function public.today_missed(date, uuid, text, date, date, date, uuid) to authenticated;
grant execute on function public.week_move(uuid, date, boolean, date, date, date, boolean, time) to authenticated;

-- PostgREST(주소로 함수를 부르는 층)가 바뀐 함수를 바로 알게 한다
notify pgrst, 'reload schema';
