-- 차곡 — ⑤ 월간 · 돌아보기 · 주 고르기 (읽기 전용 집계)
-- 날짜별 숫자 · 칸 모양만 데이터베이스가 센다. 주로 묶는 일(주 시작 요일 · 바뀌는 주 · 기본 주 · 월 카드)은
-- Worker(worker/src/review.ts)가 한다 — 주 경계가 사용자 설정에 따라 다르기 때문이다.
-- 모든 함수는 security invoker (RLS: 내 것만). 다시 붙여 넣어 실행해도 된다.

-- GET /api/month 의 days — p_from ~ p_to 의 모든 날 (칸이 없는 날도 빈 값으로)
--   { "2026-12-01": { cells: [{goal, state}], rate, items: [{name, n, category, sampleId, done}] }, ... }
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
           'items', (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'n', t.n, 'category', t.category, 'sampleId', t.sample_id, 'done', t.done)
                                     order by t."time" nulls last, t.created_at), '[]')
                       from t where t.date = d::date))), '{}')
  from generate_series(p_from, p_to, interval '1 day') d
  where p_to - p_from <= 62
$$;

-- 기록이 있는 날(예정 1개 이상)의 예정 · 완료 수 — 돌아보기 주 색인 · 주 고르기 월 카드의 유일한 출처
--   [{ date, total, done }] 날짜 순
create or replace function public.day_tally(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('date', date, 'total', total, 'done', done) order by date), '[]')
  from (select date, count(*) as total, count(*) filter (where done) as done
          from public.live_blocks(p_from, p_to, p_today) group by date) x
$$;

-- 돌아보기 한 주 — 요일별 막대(칸 모양 포함) · 목표별 (기간이 이 주와 겹치는 목표)
create or replace function public.review_week(p_from date, p_to date, p_today date default public.kst_today())
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  bars jsonb;
  goals jsonb;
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

  return jsonb_build_object('bars', bars, 'goals', goals);
end;
$$;

-- 그 주를 「계획함」으로 만들었는지 (flows F6 「계획함 정의」 · review.week-planned)
--   placed = 직접 놓거나 옮긴 칸 수(자동 배치 제외) · touched = 놓기 · 옮기기 · 배치 취소 · 계획 확인 중 하나라도
create or replace function public.week_planned(p_from date, p_to date)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  with mine as (
    select b.* from public.blocks b
      join public.checklists c on c.id = b.checklist_id and c.deleted_at is null
      join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
     where b.date between p_from and p_to
  ), v as (
    select (select count(*) from mine where deleted_at is null and (source <> 'auto' or prev_date is not null))::int as placed,
           exists (select 1 from public.week_confirms w where w.week_start = p_from) as confirmed,
           exists (select 1 from mine where deleted_at is not null) as unplaced
  )
  select jsonb_build_object('placed', placed, 'confirmed', confirmed, 'touched', placed > 0 or confirmed or unplaced) from v
$$;

revoke execute on function public.month_days(date, date, date) from anon, public;
revoke execute on function public.day_tally(date, date, date) from anon, public;
revoke execute on function public.review_week(date, date, date) from anon, public;
revoke execute on function public.week_planned(date, date) from anon, public;
grant execute on function public.month_days(date, date, date) to authenticated;
grant execute on function public.day_tally(date, date, date) to authenticated;
grant execute on function public.review_week(date, date, date) to authenticated;
grant execute on function public.week_planned(date, date) to authenticated;
