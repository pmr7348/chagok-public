-- 차곡 — ④ 목표 (목록 · 상세 · 만들기 · 고치기 · 지우기 · 되돌리기)
-- 가짜 서버 goalListApi · goalDetailApi 와 같은 모양을 돌려준다.
-- 모든 함수는 security invoker — 부른 사람의 권한(RLS: 내 것만)으로 돈다.
-- 주 경계(p_from ~ p_to)와 오늘(p_today)은 Worker 가 계산해 넘긴다 (주 시작 요일 · 바뀌는 주).
-- 다시 붙여 넣어 실행해도 된다 (함수만 바꾼다 · 데이터는 그대로).

-- 요일 고정 체크리스트의 「오늘 이후 · 아직 체크 안 한」 자동 칸을 지금 규칙(요일 · 기간)에 맞춘다
--   규칙에 안 맞는 칸만 지우고(옮긴 시간 · 날짜는 맞는 칸이면 그대로) 빠진 날을 새로 만든다.
--   지난 기록 · 완료한 칸 · 놓친 일 처리한 칸 · 배치 취소한 칸은 건드리지 않는다.
create or replace function public.resync_auto_blocks(p_checklist uuid, p_today date)
returns integer
language plpgsql security invoker
set search_path = ''
as $$
begin
  delete from public.blocks b
   using public.checklists c, public.sub_goals s, public.goals g
   where b.checklist_id = p_checklist
     and c.id = b.checklist_id and s.id = c.sub_goal_id and g.id = s.goal_id
     and b.source = 'auto' and b.date >= p_today
     and b.done_at is null and b.deleted_at is null and b.missed_action is null
     and (c.repeat <> 'days'
          or not ((array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])[extract(isodow from b.auto_date)::int] = any (c.days))
          or b.auto_date < greatest(c.active_from, g.start_date) or b.auto_date > g.end_date
          or b.date < g.start_date or b.date > g.end_date);
  return public.gen_auto_blocks(p_checklist, p_today);
end;
$$;

-- 요일 배열을 월 ~ 일 순서로 · 겹침 없이
create or replace function public.norm_days(p jsonb)
returns text[]
language sql immutable
set search_path = ''
as $$
  select coalesce(array_agg(d order by o), '{}')
  from unnest(array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) with ordinality u(d, o)
  where d in (select jsonb_array_elements_text(coalesce(p, '[]')))
$$;

-- GET /api/goals — 진행 중인 목표(끝날이 오늘 이후) · 이번 주 달성률(오늘 화면 「목표별」과 같은 계산)
--   다시 시작한 목표가 맨 위 (F8 4단계) · 나머지는 만든 순서
create or replace function public.goal_list(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  with t as (select * from public.live_blocks(p_from, p_to, p_today))
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
           'start', g.start_date, 'end', g.end_date,
           'rate', case when x.total > 0 then round(x.done * 100.0 / x.total)::int end)
         order by g.restarted_from is null, case when g.restarted_from is not null then g.created_at end desc, g.created_at, g.id), '[]')
  from public.goals g
  cross join lateral (select count(*) filter (where t.done) as done, count(*) as total from t where t.goal_id = g.id) x
  where g.end_date >= p_today
$$;

-- GET /api/goals/:id — 목표(시작 ~ 오늘 누적 달성률) · 세부목표(그 기간 누적) · 체크리스트 · 지우기 확인용 수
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
           'checklists', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'days', to_jsonb(c.days), 'count', c.count)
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

-- POST /api/goals — { name, n, category, start, end } → { id }
create or replace function public.goal_create(p jsonb)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  gid uuid;
begin
  if p ->> 'start' is null or p ->> 'end' is null or p ->> 'category' is null then
    raise exception 'period and category are required' using errcode = '22023';
  end if;
  insert into public.goals (name, color_n, category, start_date, end_date)
  values (btrim(p ->> 'name'), (p ->> 'n')::smallint, p ->> 'category', (p ->> 'start')::date, (p ->> 'end')::date)
  returning id into gid;
  return jsonb_build_object('id', gid);
end;
$$;

-- PUT /api/goals/:id — { name, n, category?, start?, end? }
--   분야를 바꾸면 추천 목표 표시(sample_id)를 지운다 (flows 「목표 분야 · 아이콘 규칙」)
--   기간을 바꾸면 요일 고정 체크리스트의 앞으로 칸을 새 기간에 맞춘다
create or replace function public.goal_update(p_goal uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  g record;
  ck uuid;
begin
  select * into g from public.goals where id = p_goal for update;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  update public.goals set
    name = btrim(p ->> 'name'),
    color_n = coalesce((p ->> 'n')::smallint, color_n),
    category = coalesce(p ->> 'category', category),
    sample_id = case when p ->> 'category' is not null and p ->> 'category' <> category then null else sample_id end,
    start_date = coalesce((p ->> 'start')::date, start_date),
    end_date = coalesce((p ->> 'end')::date, end_date)
  where id = p_goal;

  if coalesce((p ->> 'start')::date, g.start_date) <> g.start_date or coalesce((p ->> 'end')::date, g.end_date) <> g.end_date then
    for ck in
      select c.id from public.checklists c join public.sub_goals s on s.id = c.sub_goal_id
       where s.goal_id = p_goal and c.deleted_at is null and s.deleted_at is null
    loop
      perform public.resync_auto_blocks(ck, p_today);
    end loop;
  end if;
  return '{}'::jsonb;
end;
$$;

-- DELETE /api/goals/:id — 목표와 그 아래 세부목표 · 체크리스트 · 기록을 모두 지운다 (확인 시트를 거친 뒤 · 되돌리기 없음)
create or replace function public.goal_delete(p_goal uuid)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
begin
  delete from public.goals where id = p_goal;
  if not found then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  return '{}'::jsonb;
end;
$$;

-- POST /api/goals/:id/sub-goals — { name, start?, end? } (기간이 없으면 목표 기간) → { id }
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
  insert into public.sub_goals (goal_id, name, start_date, end_date, sort)
  values (g.id, btrim(p ->> 'name'),
          coalesce((p ->> 'start')::date, g.start_date), coalesce((p ->> 'end')::date, g.end_date),
          (select coalesce(max(sort), -1) + 1 from public.sub_goals where goal_id = g.id))
  returning id into sid;
  return jsonb_build_object('id', sid);
end;
$$;

-- PUT /api/sub-goals/:id — { name, start?, end? }
--   자동 칸은 목표 기간을 따르므로 세부목표 기간을 바꿔도 칸은 그대로다 (세부목표 달성률만 그 기간으로 센다)
create or replace function public.sub_goal_update(p_sub uuid, p jsonb)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
begin
  update public.sub_goals set
    name = btrim(p ->> 'name'),
    start_date = coalesce((p ->> 'start')::date, start_date),
    end_date = coalesce((p ->> 'end')::date, end_date)
  where id = p_sub and deleted_at is null;
  if not found then
    raise exception 'sub goal not found' using errcode = 'P0002';
  end if;
  return '{}'::jsonb;
end;
$$;

-- POST /api/sub-goals/:id/checklists — { name, repeat: days|count, days[], count } → { id }
--   오늘부터 배치된다 · 요일 고정이면 목표 끝날까지 자동 칸을 만든다
create or replace function public.checklist_create(p_sub uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  ds text[] := public.norm_days(p -> 'days');
  rep text := p ->> 'repeat';
  cid uuid;
begin
  if not exists (select 1 from public.sub_goals where id = p_sub and deleted_at is null) then
    raise exception 'sub goal not found' using errcode = 'P0002';
  end if;
  insert into public.checklists (sub_goal_id, name, repeat, days, count, active_from, sort)
  values (p_sub, btrim(p ->> 'name'), rep,
          case when rep = 'days' then ds else '{}' end,
          case when rep = 'days' then cardinality(ds) else (p ->> 'count')::smallint end,
          p_today,
          (select coalesce(max(sort), -1) + 1 from public.checklists where sub_goal_id = p_sub))
  returning id into cid;
  perform public.gen_auto_blocks(cid, p_today);
  return jsonb_build_object('id', cid);
end;
$$;

-- PUT /api/checklists/:id — { name, repeat, days[], count }
--   요일 · 반복 방식을 바꾸면 오늘 이후 · 체크 안 한 자동 칸만 새 규칙에 맞춘다 (지난 기록은 그대로)
create or replace function public.checklist_update(p_checklist uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  ds text[] := public.norm_days(p -> 'days');
  rep text := p ->> 'repeat';
begin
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

-- DELETE /api/items/:id — 세부목표 또는 체크리스트를 지운다 (되돌리기용으로 표시만 · wk-30)
--   세부목표를 지우면 그 아래 체크리스트도 함께 (함께 지운 것만 되돌리기에서 함께 살린다)
--   이미 지운 것을 다시 지우면 그대로 성공 (다시 시도 버튼)
create or replace function public.item_delete(p_item uuid)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  del timestamptz;
begin
  select deleted_at into del from public.sub_goals where id = p_item;
  if found then
    if del is null then
      update public.checklists set deleted_at = now(), deleted_with = p_item where sub_goal_id = p_item and deleted_at is null;
      update public.sub_goals set deleted_at = now() where id = p_item;
    end if;
    return '{}'::jsonb;
  end if;
  select deleted_at into del from public.checklists where id = p_item;
  if found then
    if del is null then
      update public.checklists set deleted_at = now(), deleted_with = null where id = p_item;
    end if;
    return '{}'::jsonb;
  end if;
  raise exception 'item not found' using errcode = 'P0002';
end;
$$;

-- POST /api/items/:id/restore — 지운 세부목표(함께 지운 체크리스트 포함) 또는 체크리스트를 살린다
create or replace function public.item_restore(p_item uuid)
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
begin
  update public.sub_goals set deleted_at = null where id = p_item;
  if found then
    update public.checklists set deleted_at = null, deleted_with = null where deleted_with = p_item;
    return '{}'::jsonb;
  end if;
  update public.checklists set deleted_at = null, deleted_with = null where id = p_item;
  if found then
    return '{}'::jsonb;
  end if;
  raise exception 'item not found' using errcode = 'P0002';
end;
$$;

revoke execute on function public.resync_auto_blocks(uuid, date) from anon, public;
revoke execute on function public.norm_days(jsonb) from anon, public;
revoke execute on function public.goal_list(date, date, date) from anon, public;
revoke execute on function public.goal_detail(uuid, date) from anon, public;
revoke execute on function public.goal_create(jsonb) from anon, public;
revoke execute on function public.goal_update(uuid, jsonb, date) from anon, public;
revoke execute on function public.goal_delete(uuid) from anon, public;
revoke execute on function public.sub_goal_create(uuid, jsonb) from anon, public;
revoke execute on function public.sub_goal_update(uuid, jsonb) from anon, public;
revoke execute on function public.checklist_create(uuid, jsonb, date) from anon, public;
revoke execute on function public.checklist_update(uuid, jsonb, date) from anon, public;
revoke execute on function public.item_delete(uuid) from anon, public;
revoke execute on function public.item_restore(uuid) from anon, public;
grant execute on function public.resync_auto_blocks(uuid, date) to authenticated;
grant execute on function public.norm_days(jsonb) to authenticated;
grant execute on function public.goal_list(date, date, date) to authenticated;
grant execute on function public.goal_detail(uuid, date) to authenticated;
grant execute on function public.goal_create(jsonb) to authenticated;
grant execute on function public.goal_update(uuid, jsonb, date) to authenticated;
grant execute on function public.goal_delete(uuid) to authenticated;
grant execute on function public.sub_goal_create(uuid, jsonb) to authenticated;
grant execute on function public.sub_goal_update(uuid, jsonb) to authenticated;
grant execute on function public.checklist_create(uuid, jsonb, date) to authenticated;
grant execute on function public.checklist_update(uuid, jsonb, date) to authenticated;
grant execute on function public.item_delete(uuid) to authenticated;
grant execute on function public.item_restore(uuid) to authenticated;
