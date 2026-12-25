-- 차곡 — ⑥ 지난 목표 · 탈퇴
-- 지난 목표 = 끝날이 오늘 전인 목표 (flows F8). 가짜 서버 pastGoalsApi · withdrawApi 와 같은 모양을 돌려준다.
-- 탈퇴(delete_my_account)만 security definer 다 — 로그인 정보(auth.users)는 본인도 직접 지울 수 없어서,
-- 「부른 사람 자신(auth.uid())의 줄만」 지우는 이 함수 하나로 연다. 그 밖은 모두 security invoker (RLS: 내 것만).
-- 다시 붙여 넣어 실행해도 된다.

-- GET /api/past-goals 의 items — 최근에 끝난 목표부터 · 최종 달성률(전체 기간)
create or replace function public.past_goal_list(p_today date default public.kst_today())
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
           'start', g.start_date, 'end', g.end_date,
           'rate', (select case when count(*) > 0 then round(count(*) filter (where b.done) * 100.0 / count(*))::int end
                      from public.live_blocks(g.start_date, g.end_date, p_today) b where b.goal_id = g.id))
         order by g.end_date desc, g.created_at desc), '[]')
  from public.goals g
  where g.end_date < p_today
$$;

-- GET /api/past-goals/:id — 목표 · 세부목표별 체크리스트 기록(예정 · 완료) · 지우기 확인용 수
create or replace function public.past_goal_detail(p_goal uuid, p_today date default public.kst_today())
returns jsonb
language plpgsql stable security invoker
set search_path = ''
as $$
declare
  g record;
  upto date;
  subs jsonb;
  tot int;
  dn int;
begin
  select * into g from public.goals where id = p_goal;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  upto := least(g.end_date, p_today);

  with t as (select * from public.live_blocks(g.start_date, upto, p_today) where goal_id = g.id)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'name', s.name,
           'checklists', (select coalesce(jsonb_agg(jsonb_build_object(
                                     'id', c.id, 'name', c.name,
                                     'total', (select count(*) from t where t.checklist_id = c.id),
                                     'done', (select count(*) from t where t.checklist_id = c.id and t.done))
                                   order by c.sort, c.created_at), '[]')
                            from public.checklists c where c.sub_goal_id = s.id and c.deleted_at is null))
         order by s.sort, s.created_at), '[]'),
         (select count(*) from t), (select count(*) from t where t.done)
    into subs, tot, dn
    from public.sub_goals s where s.goal_id = g.id and s.deleted_at is null;

  return jsonb_build_object(
    'goal', jsonb_build_object('id', g.id, 'n', g.color_n, 'category', g.category, 'sampleId', g.sample_id, 'name', g.name,
                               'start', g.start_date, 'end', g.end_date,
                               'rate', case when tot > 0 then round(dn * 100.0 / tot)::int end),
    'subGoals', subs,
    'counts', jsonb_build_object(
      'sub', jsonb_array_length(subs),
      'check', (select coalesce(sum(jsonb_array_length(x -> 'checklists')), 0)::int from jsonb_array_elements(subs) x),
      'log', dn)
  );
end;
$$;

-- POST /api/past-goals/:id/restart — { name?, start, end } → { id }
--   구조 복사 + 새 기간 (flows F8 4단계): 색 · 분야 · 추천 표시 · 세부목표 · 체크리스트(반복 규칙 그대로)를 새 목표로.
--   기록(칸)은 가져오지 않는다. 요일 고정 체크리스트는 새 기간의 칸을 오늘(또는 시작일)부터 만든다.
create or replace function public.goal_restart(p_goal uuid, p jsonb, p_today date default public.kst_today())
returns jsonb
language plpgsql security invoker
set search_path = ''
as $$
declare
  g record;
  s record;
  c record;
  gid uuid;
  sid uuid;
  cid uuid;
  st date := (p ->> 'start')::date;
  en date := (p ->> 'end')::date;
begin
  select * into g from public.goals where id = p_goal;
  if g.id is null then
    raise exception 'goal not found' using errcode = 'P0002';
  end if;
  if st is null or en is null then
    raise exception 'period is required' using errcode = '22023';
  end if;
  insert into public.goals (name, color_n, category, sample_id, start_date, end_date, restarted_from)
  values (coalesce(nullif(btrim(p ->> 'name'), ''), g.name), g.color_n, g.category, g.sample_id, st, en, g.id)
  returning id into gid;

  for s in select * from public.sub_goals where goal_id = g.id and deleted_at is null order by sort, created_at loop
    insert into public.sub_goals (goal_id, name, start_date, end_date, sort)
    values (gid, s.name, st, en, s.sort)
    returning id into sid;
    for c in select * from public.checklists where sub_goal_id = s.id and deleted_at is null order by sort, created_at loop
      insert into public.checklists (sub_goal_id, name, repeat, days, count, active_from, sort)
      values (sid, c.name, c.repeat, c.days, c.count, greatest(st, p_today), c.sort)
      returning id into cid;
      perform public.gen_auto_blocks(cid, greatest(st, p_today));
    end loop;
  end loop;
  return jsonb_build_object('id', gid);
end;
$$;

-- GET /api/withdraw/summary — 탈퇴하면 지워지는 것의 수
create or replace function public.withdraw_summary(p_today date default public.kst_today())
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'goals', (select count(*) from public.goals where end_date >= p_today),
    'past', (select count(*) from public.goals where end_date < p_today),
    'subs', (select count(*) from public.sub_goals where deleted_at is null),
    'checklists', (select count(*) from public.checklists where deleted_at is null),
    'placements', (select count(*) from public.blocks b
                     join public.checklists c on c.id = b.checklist_id and c.deleted_at is null
                     join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
                    where b.deleted_at is null),
    'records', (select count(*) from public.blocks b
                  join public.checklists c on c.id = b.checklist_id and c.deleted_at is null
                  join public.sub_goals s on s.id = c.sub_goal_id and s.deleted_at is null
                 where b.deleted_at is null and b.done_at is not null)
  )
$$;

-- POST /api/withdraw — 내 계정과 모든 기록을 지운다 (되돌릴 수 없음)
--   auth.users 한 줄을 지우면 profiles · goals · … · events 가 모두 함께 지워진다 (on delete cascade)
create or replace function public.delete_my_account()
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  delete from auth.users where id = uid;
  return '{}'::jsonb;
end;
$$;

revoke execute on function public.past_goal_list(date) from anon, public;
revoke execute on function public.past_goal_detail(uuid, date) from anon, public;
revoke execute on function public.goal_restart(uuid, jsonb, date) from anon, public;
revoke execute on function public.withdraw_summary(date) from anon, public;
revoke execute on function public.delete_my_account() from anon, public;
grant execute on function public.past_goal_list(date) to authenticated;
grant execute on function public.past_goal_detail(uuid, date) to authenticated;
grant execute on function public.goal_restart(uuid, jsonb, date) to authenticated;
grant execute on function public.withdraw_summary(date) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
