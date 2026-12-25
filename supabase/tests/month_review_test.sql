-- 차곡 — ⑤ 월간 · 돌아보기 · 주 고르기 함수 테스트 (month_days · day_tally · review_week · week_planned)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다. 「오늘」은 2026-12-23(수)로 고정해 넘긴다.
--   A: 영어 회화(12/14 ~ 3/16) — 쉐도잉(월수금) · 단어(화목) · 복습(일) → 토요일만 빈 날
--   이번 주 12/21 ~ 12/27 · 다음 주 12/28 ~ 1/3

drop table if exists pg_temp.mr_result;
create temp table mr_result (no int, test text, result text, detail text);
grant all on mr_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a5';
  b uuid := '00000000-0000-4000-a000-0000000000b5';
  t date := '2026-12-23';
  wf date := '2026-12-21';
  wt date := '2026-12-27';
  payload jsonb := '{
    "goal": { "name": "영어 회화 늘리기", "n": 1, "category": "study", "sampleId": "english" },
    "period": { "start": "2026-12-14", "end": "2027-03-16" },
    "subs": [ { "id": "s1", "name": "일상 표현 익히기" }, { "id": "s2", "name": "단어 늘리기" } ],
    "checklists": [
      { "id": "c1", "name": "쉐도잉 20분", "sub": "s1", "days": ["mon", "wed", "fri"] },
      { "id": "c2", "name": "단어 20개", "sub": "s2", "days": ["tue", "thu"] },
      { "id": "c3", "name": "한 주 복습", "sub": "s1", "days": ["sun"] }
    ],
    "firstDate": "2026-12-14"
  }';
  v jsonb;
  c1 uuid;
  blk uuid;
  i int := 0;
  ok boolean;
  err text;
begin
  delete from auth.users where id in (a, b);
  insert into auth.users (id, aud, role, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', '{"nickname":"A"}'), (b, 'authenticated', 'authenticated', '{"nickname":"B"}');

  -- ── A ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  perform public.complete_onboarding(payload);
  select id into c1 from public.checklists where name = '쉐도잉 20분';
  perform public.today_check(t, c1, true, null, t);

  -- 월간: 12월 달력 (앞뒤 주 포함 11/24 ~ 1/9 = 47일)
  v := public.month_days('2026-11-24', '2027-01-09', t);
  i := i + 1; insert into mr_result values (i, '월간: 47일 모두 있음 · 기록 없는 날은 빈 칸 · 달성률 없음',
    case when (select count(*) from jsonb_object_keys(v)) = 47 and v -> '2026-12-01' -> 'cells' = '[]'::jsonb
          and v -> '2026-12-01' -> 'rate' = 'null'::jsonb and v -> '2026-12-01' -> 'items' = '[]'::jsonb then 'PASS' else 'FAIL' end,
    (select count(*) from jsonb_object_keys(v))::text);
  i := i + 1; insert into mr_result values (i, '월간: 오늘 완료 → 100% · 할 일 완료 표시 · 색 · 이름',
    case when v -> '2026-12-23' ->> 'rate' = '100' and v -> '2026-12-23' -> 'items' -> 0 ->> 'done' = 'true'
          and v -> '2026-12-23' -> 'items' -> 0 ->> 'name' = '쉐도잉 20분' and v -> '2026-12-23' -> 'cells' -> 0 ->> 'goal' = '1'
          and v -> '2026-12-23' -> 'cells' -> 0 ->> 'state' = 'done' then 'PASS' else 'FAIL' end, v ->> '2026-12-23');
  i := i + 1; insert into mr_result values (i, '월간: 지난 날 안 한 칸 = 놓침 · 0% · 앞으로 날 = 예정',
    case when v -> '2026-12-22' -> 'cells' -> 0 ->> 'state' = 'missed' and v -> '2026-12-22' ->> 'rate' = '0'
          and v -> '2026-12-24' -> 'cells' -> 0 ->> 'state' = 'planned' then 'PASS' else 'FAIL' end, v ->> '2026-12-22');
  i := i + 1; insert into mr_result values (i, '월간: 두 달 넘게 한 번에 묻기 → 빈 값',
    case when public.month_days('2026-01-01', '2026-12-31', t) = '{}'::jsonb then 'PASS' else 'FAIL' end, null);

  -- 날짜별 예정 · 완료 (돌아보기 색인 · 주 고르기 출처)
  v := public.day_tally('2000-01-01', wt, t);
  i := i + 1; insert into mr_result values (i, '날짜별: 첫 기록 12/14 · 토요일 빼고 12일 · 완료 1',
    case when jsonb_array_length(v) = 12 and v -> 0 ->> 'date' = '2026-12-14'
          and (select sum((x ->> 'total')::int) from jsonb_array_elements(v) x) = 12
          and (select sum((x ->> 'done')::int) from jsonb_array_elements(v) x) = 1
          and not exists (select 1 from jsonb_array_elements(v) x where x ->> 'date' in ('2026-12-19', '2026-12-26')) then 'PASS' else 'FAIL' end,
    jsonb_array_length(v)::text);

  -- 돌아보기 한 주
  v := public.review_week(wf, wt, t);
  i := i + 1; insert into mr_result values (i, '돌아보기: 요일 막대 7개 · 화 0/1 0% · 수 1/1 100% · 토 0 (달성률 없음)',
    case when jsonb_array_length(v -> 'bars') = 7 and v -> 'bars' -> 1 ->> 'rate' = '0' and v -> 'bars' -> 1 ->> 'done' = '0' and v -> 'bars' -> 2 ->> 'date' = '2026-12-23' and v -> 'bars' -> 2 ->> 'rate' = '100'
          and v -> 'bars' -> 2 ->> 'weekday' = 'wed' and v -> 'bars' -> 5 ->> 'total' = '0' and v -> 'bars' -> 5 -> 'rate' = 'null'::jsonb
          and v -> 'bars' -> 5 -> 'cells' = '[]'::jsonb then 'PASS' else 'FAIL' end, v ->> 'bars');
  i := i + 1; insert into mr_result values (i, '돌아보기: 목표별 1/6 = 17%',
    case when jsonb_array_length(v -> 'goals') = 1 and v -> 'goals' -> 0 ->> 'done' = '1' and v -> 'goals' -> 0 ->> 'total' = '6'
          and v -> 'goals' -> 0 ->> 'rate' = '17' then 'PASS' else 'FAIL' end, v ->> 'goals');
  i := i + 1; insert into mr_result values (i, '돌아보기: 목표 기간 밖 주(11월) → 목표 없음',
    case when public.review_week('2026-11-02', '2026-11-08', t) -> 'goals' = '[]'::jsonb then 'PASS' else 'FAIL' end, null);
  begin
    perform public.review_week('2026-12-01', '2026-12-31', t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into mr_result values (i, '돌아보기: 한 주보다 긴 범위 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 계획함 (week-planned)
  v := public.week_planned(wf, wt);
  i := i + 1; insert into mr_result values (i, '계획함: 자동 배치만 → 아님',
    case when v ->> 'touched' = 'false' and v ->> 'placed' = '0' and v ->> 'confirmed' = 'false' then 'PASS' else 'FAIL' end, v::text);
  select id into blk from public.blocks where checklist_id = c1 and date = '2026-12-25';
  perform public.week_move(blk, '2026-12-26', false, wf, wt, t);
  v := public.week_planned(wf, wt);
  i := i + 1; insert into mr_result values (i, '계획함: 칸 하나 옮김 → 놓은 수 1',
    case when v ->> 'touched' = 'true' and v ->> 'placed' = '1' then 'PASS' else 'FAIL' end, v::text);
  perform public.week_confirm(wf);
  v := public.week_planned(wf, wt);
  i := i + 1; insert into mr_result values (i, '계획함: 계획 확인 → 확인됨', case when v ->> 'confirmed' = 'true' then 'PASS' else 'FAIL' end, v::text);
  select id into blk from public.blocks where checklist_id = c1 and date = '2026-12-28';
  perform public.week_unplace(blk, false, '2026-12-28', t);
  v := public.week_planned('2026-12-28', '2027-01-03');
  i := i + 1; insert into mr_result values (i, '계획함: 다음 주 칸 배치 취소만 → 계획함 · 놓은 수 0 · 확인 안 함',
    case when v ->> 'touched' = 'true' and v ->> 'placed' = '0' and v ->> 'confirmed' = 'false' then 'PASS' else 'FAIL' end, v::text);

  -- ── B: A 의 기록은 보이지 않는다 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  i := i + 1; insert into mr_result values (i, 'B: 날짜별 기록 없음', case when public.day_tally('2000-01-01', wt, t) = '[]'::jsonb then 'PASS' else 'FAIL' end, null);
  i := i + 1; insert into mr_result values (i, 'B: 월간 오늘 칸 없음', case when public.month_days(wf, wt, t) -> '2026-12-23' -> 'cells' = '[]'::jsonb then 'PASS' else 'FAIL' end, null);
  i := i + 1; insert into mr_result values (i, 'B: 돌아보기 목표 없음', case when public.review_week(wf, wt, t) -> 'goals' = '[]'::jsonb then 'PASS' else 'FAIL' end, null);
  i := i + 1; insert into mr_result values (i, 'B: A 가 계획한 주도 B 에게는 계획함 아님', case when public.week_planned(wf, wt) ->> 'touched' = 'false' then 'PASS' else 'FAIL' end, null);

  -- ── 로그인 안 한 사람 ──
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin perform public.day_tally('2000-01-01', wt, t); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into mr_result values (i, '로그인 안 함: 날짜별 기록 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);
  begin perform public.month_days(wf, wt, t); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into mr_result values (i, '로그인 안 함: 월간 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  reset role;
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from mr_result order by no;
