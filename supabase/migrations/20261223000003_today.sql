-- 차곡 — ② 오늘 화면: 조회 · 체크 · 놓친 일 처리
-- 세 함수 모두 security invoker: 부른 사람의 권한(RLS)으로 돈다 — 남의 칸은 보이지도 바뀌지도 않는다
-- 주 경계(월/일 시작 · 전환 주)는 Worker 가 계산해 넘긴다 (worker/src/dates.ts — 화면 src/lib/dates.ts 와 같은 규칙)
-- 상태는 저장하지 않고 계산한다 (가짜 서버 world.ts stateFor 와 같은 규칙):
--   완료 = done_at 있음 · 놓침 = 오늘 전 + 완료 아님 · 예정 = 그 밖
--   놓친 일을 다른 날로 옮겼거나(moved) 다음 주로 넘겼으면(next-week) 원래 칸은 세지 않는다

-- 세는 칸: 지우지 않은 칸 · 지우지 않은 체크리스트/세부목표 · 목표 기간 안 · 옮기거나 넘기지 않은 것
create or replace function public.live_blocks(p_from date, p_to date, p_today date)
returns table (
  id uuid, checklist_id uuid, date date, "time" text, created_at timestamptz,
  done boolean, state text, missed_action text,
  name text, goal_id uuid, n smallint, category text, sample_id text
)
language sql stable security invoker
set search_path = ''
as $$
  select b.id, b.checklist_id, b.date, to_char(b.time, 'HH24:MI'), b.created_at,
         b.done_at is not null,
         case when b.done_at is not null then 'done' when b.date < p_today then 'missed' else 'planned' end,
         b.missed_action,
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

-- GET /api/today 응답 (가짜 서버 todayApi 와 같은 모양)
--   p_date: 보는 날 · p_from ~ p_to: 그 날이 든 주 · p_today: 오늘(한국 시간)
--   p_first_to: 첫 배치일이 오늘 뒤면 그 주의 마지막 날 (아니면 null) — 「아직 시작 전」 배치 수를 센다
create or replace function public.today_view(p_date date, p_from date, p_to date, p_today date default public.kst_today(), p_first_to date default null)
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
           'id', id, 'item', checklist_id, 'name', name, 'n', n, 'category', category, 'sampleId', sample_id,
           'time', "time", 'done', done) order by "time" nulls last, created_at), '[]'),
         count(*), count(*) filter (where done)
    into items, n_total, n_done
    from public.live_blocks(p_from, p_to, p_today) where date = p_date;

  -- 놓친 일은 오늘을 볼 때만 · 이번 주 지난 날 · 아직 처리하지 않은 것
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'item', checklist_id, 'name', name, 'n', n, 'category', category, 'sampleId', sample_id,
           'date', date, 'time', "time") order by date, "time" nulls last, created_at), '[]')
    into missed
    from public.live_blocks(p_from, p_to, p_today) where p_date = p_today and state = 'missed' and missed_action is null;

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

-- POST /api/today/check — 그 날 그 체크리스트 칸 하나를 완료 / 완료 취소
--   p_block 이 있으면 그 칸, 없으면 같은 날 같은 체크리스트 중 바꿀 수 있는 첫 칸 (화면은 체크리스트 id 를 보낸다)
create or replace function public.today_check(p_date date, p_checklist uuid, p_done boolean, p_block uuid default null, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  bid uuid;
begin
  if p_date > p_today then
    raise exception 'future day' using errcode = '22023';
  end if;
  select b.id into bid
    from public.live_blocks(p_date, p_date, p_today) b
   where (p_block is null or b.id = p_block)
     and b.checklist_id = p_checklist
     and b.done = not p_done
   order by b."time" nulls last, b.created_at
   limit 1;
  if bid is null then
    -- 이미 그 상태면 그대로 성공 (두 번 눌러도 같은 결과)
    if exists (select 1 from public.live_blocks(p_date, p_date, p_today) b
                where (p_block is null or b.id = p_block) and b.checklist_id = p_checklist and b.done = p_done) then
      return jsonb_build_object('id', null);
    end if;
    raise exception 'block not found' using errcode = 'P0002';
  end if;
  update public.blocks
     set done_at = case when p_done then now() end,
         missed_action = case when not p_done and missed_action = 'done' then null else missed_action end
   where id = bid;
  insert into public.events (name, props) values ('check', jsonb_build_object('done', p_done, 'late', p_date < p_today));
  return jsonb_build_object('id', bid);
end;
$$;

-- POST /api/today/missed — 놓친 일 처리: done(완료로) · move(다른 날로) · next-week(다음 주 트레이로) · undo(되돌리기)
create or replace function public.today_missed(p_date date, p_checklist uuid, p_action text, p_target date default null, p_next_week date default null, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  b record;
begin
  if p_date >= p_today then
    raise exception 'not a past day' using errcode = '22023';
  end if;

  if p_action = 'undo' then
    select x.id, x.missed_action into b
      from public.blocks x
     where x.checklist_id = p_checklist and x.date = p_date and x.deleted_at is null and x.missed_action is not null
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
   order by x."time" nulls last, x.created_at
   limit 1;
  if b.id is null then
    raise exception 'missed block not found' using errcode = 'P0002';
  end if;

  if p_action = 'done' then
    update public.blocks set done_at = now(), missed_action = 'done' where id = b.id;
  elsif p_action = 'move' then
    if p_target is null or p_target < p_today then
      raise exception 'move target must be today or later' using errcode = '22023';
    end if;
    update public.blocks set missed_action = 'moved' where id = b.id;
    insert into public.blocks (checklist_id, date, source, from_block) values (p_checklist, p_target, 'moved', b.id);
  else
    if p_next_week is null or p_next_week <= p_today then
      raise exception 'next week start required' using errcode = '22023';
    end if;
    update public.blocks set missed_action = 'next-week' where id = b.id;
    insert into public.tray_entries (week_start, checklist_id, reason, qty, from_block) values (p_next_week, p_checklist, 'carried', 1, b.id);
  end if;
  return jsonb_build_object('id', b.id);
end;
$$;

-- 로그인 안 한 사람은 부를 수 없다
revoke execute on function public.live_blocks(date, date, date) from anon, public;
revoke execute on function public.today_view(date, date, date, date, date) from anon, public;
revoke execute on function public.today_check(date, uuid, boolean, uuid, date) from anon, public;
revoke execute on function public.today_missed(date, uuid, text, date, date, date) from anon, public;
grant execute on function public.live_blocks(date, date, date) to authenticated;
grant execute on function public.today_view(date, date, date, date, date) to authenticated;
grant execute on function public.today_check(date, uuid, boolean, uuid, date) to authenticated;
grant execute on function public.today_missed(date, uuid, text, date, date, date) to authenticated;
