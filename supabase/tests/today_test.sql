-- 차곡 — ② 오늘 화면 함수 테스트 (today_view · today_check · today_missed)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다. 「오늘」은 2026-12-23(수)로 고정해 넘긴다.
--   A: 목표 12/14 ~ 3/16 · 첫 배치 12/14 · 쉐도잉(월수금) · 단어(화목) · 복습(일)
--   이번 주 12/21(월) ~ 12/27(일): 쉐도잉 21·23·25 · 단어 22·24 · 복습 27 = 6칸 / 21 · 22 는 놓침

drop table if exists pg_temp.td_result;
create temp table td_result (no int, test text, result text, detail text);
grant all on td_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a2';
  b uuid := '00000000-0000-4000-a000-0000000000b2';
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
  c2 uuid;
  n int;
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
  select id into c2 from public.checklists where name = '단어 20개';

  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '오늘 할 일 1개 (수: 쉐도잉)',
    case when jsonb_array_length(v -> 'items') = 1 and v -> 'items' -> 0 ->> 'name' = '쉐도잉 20분' and (v -> 'items' -> 0 ->> 'done')::boolean = false then 'PASS' else 'FAIL' end, v ->> 'items');
  i := i + 1; insert into td_result values (i, '요약: 0/1 · 0%',
    case when v -> 'summary' = '{"total":1,"done":0,"rate":0}' then 'PASS' else 'FAIL' end, v ->> 'summary');
  i := i + 1; insert into td_result values (i, '놓친 일 2개 (월 쉐도잉 · 화 단어)',
    case when jsonb_array_length(v -> 'missed') = 2 and v -> 'missed' -> 0 ->> 'date' = '2026-12-21' and v -> 'missed' -> 1 ->> 'name' = '단어 20개' then 'PASS' else 'FAIL' end, v ->> 'missed');
  i := i + 1; insert into td_result values (i, '요일 띠 7일 · 칸 6개 · 월요일 칸 = 놓침',
    case when jsonb_array_length(v -> 'weekDays') = 7
          and (select sum((d ->> 'planned')::int) from jsonb_array_elements(v -> 'weekDays') d) = 6
          and v -> 'weekDays' -> 0 -> 'cells' = '[{"goal":1,"state":"missed"}]' then 'PASS' else 'FAIL' end, v -> 'weekDays' ->> 0);
  i := i + 1; insert into td_result values (i, '목표별 이번 주: 0/6',
    case when jsonb_array_length(v -> 'goals') = 1 and v -> 'goals' -> 0 ->> 'total' = '6' and v -> 'goals' -> 0 ->> 'done' = '0' then 'PASS' else 'FAIL' end, v ->> 'goals');
  i := i + 1; insert into td_result values (i, '시작 전 아님 → notStarted 없음',
    case when v -> 'notStarted' = 'null'::jsonb then 'PASS' else 'FAIL' end, v ->> 'notStarted');

  -- 다른 날 보기: 놓친 일은 오늘을 볼 때만
  v := public.today_view('2026-12-22', wf, wt, t);
  i := i + 1; insert into td_result values (i, '지난 날 보기: 그 날 할 일 · 놓친 일 목록 없음',
    case when jsonb_array_length(v -> 'items') = 1 and jsonb_array_length(v -> 'missed') = 0 and v ->> 'date' = '2026-12-22' then 'PASS' else 'FAIL' end, null);

  -- 체크
  perform public.today_check(t, c1, true, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '체크 → 1/1 · 100% · 목표 1/6',
    case when v -> 'summary' = '{"total":1,"done":1,"rate":100}' and v -> 'goals' -> 0 ->> 'done' = '1' then 'PASS' else 'FAIL' end, v ->> 'summary');
  v := public.today_check(t, c1, true, null, t);
  i := i + 1; insert into td_result values (i, '같은 체크 두 번 → 그대로 성공', case when v = '{"id":null}' then 'PASS' else 'FAIL' end, v::text);
  perform public.today_check(t, c1, false, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '체크 취소 → 0/1', case when v -> 'summary' ->> 'done' = '0' then 'PASS' else 'FAIL' end, null);

  begin
    perform public.today_check('2026-12-24', c2, true, null, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into td_result values (i, '앞날 체크 → 막힘 (22023)', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 지난 날을 늦게 체크하면 놓친 일에서 빠진다
  perform public.today_check('2026-12-22', c2, true, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '지난 날 늦은 체크 → 놓친 일 1개', case when jsonb_array_length(v -> 'missed') = 1 then 'PASS' else 'FAIL' end, null);
  perform public.today_check('2026-12-22', c2, false, null, t);

  -- 놓친 일: 완료로
  perform public.today_missed('2026-12-21', c1, 'done', null, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '놓친 일 완료로 → 놓친 일 1개 · 월요일 칸 완료',
    case when jsonb_array_length(v -> 'missed') = 1 and v -> 'weekDays' -> 0 -> 'cells' = '[{"goal":1,"state":"done"}]' then 'PASS' else 'FAIL' end, null);
  perform public.today_missed('2026-12-21', c1, 'undo', null, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '되돌리기 → 놓친 일 2개 · 월요일 칸 놓침',
    case when jsonb_array_length(v -> 'missed') = 2 and v -> 'weekDays' -> 0 -> 'cells' = '[{"goal":1,"state":"missed"}]' then 'PASS' else 'FAIL' end, null);

  -- 놓친 일: 다른 날로 (화 단어 → 금)
  perform public.today_missed('2026-12-22', c2, 'move', '2026-12-25', null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '다른 날로 → 화 0칸 · 금 2칸 · 주 6칸 그대로',
    case when v -> 'weekDays' -> 1 ->> 'planned' = '0' and v -> 'weekDays' -> 4 ->> 'planned' = '2'
          and (select sum((d ->> 'planned')::int) from jsonb_array_elements(v -> 'weekDays') d) = 6
          and jsonb_array_length(v -> 'missed') = 1 then 'PASS' else 'FAIL' end, null);
  perform public.today_missed('2026-12-22', c2, 'undo', null, null, t);
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, '되돌리기 → 화 1칸 · 금 1칸',
    case when v -> 'weekDays' -> 1 ->> 'planned' = '1' and v -> 'weekDays' -> 4 ->> 'planned' = '1' then 'PASS' else 'FAIL' end, null);

  begin
    perform public.today_missed('2026-12-22', c2, 'move', '2026-12-20', null, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into td_result values (i, '지난 날로 옮기기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 놓친 일: 다음 주로
  perform public.today_missed('2026-12-21', c1, 'next-week', null, '2026-12-28', t);
  v := public.today_view(t, wf, wt, t);
  select count(*) into n from public.tray_entries where week_start = '2026-12-28' and reason = 'carried' and qty = 1;
  i := i + 1; insert into td_result values (i, '다음 주로 → 다음 주 트레이 1 · 이번 주 5칸',
    case when n = 1 and (select sum((d ->> 'planned')::int) from jsonb_array_elements(v -> 'weekDays') d) = 5 then 'PASS' else 'FAIL' end, n || '개');
  perform public.today_missed('2026-12-21', c1, 'undo', null, null, t);
  select count(*) into n from public.tray_entries;
  i := i + 1; insert into td_result values (i, '되돌리기 → 트레이 0', case when n = 0 then 'PASS' else 'FAIL' end, n || '개');

  -- ── B: A 의 것은 보이지도 바뀌지도 않는다 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  v := public.today_view(t, wf, wt, t);
  i := i + 1; insert into td_result values (i, 'B: A 의 할 일 · 목표 안 보임',
    case when jsonb_array_length(v -> 'items') = 0 and jsonb_array_length(v -> 'goals') = 0 and jsonb_array_length(v -> 'missed') = 0 then 'PASS' else 'FAIL' end, null);
  begin
    perform public.today_check(t, c1, true, null, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into td_result values (i, 'B: A 의 칸 체크 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  begin
    perform public.today_missed('2026-12-21', c1, 'done', null, null, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into td_result values (i, 'B: A 의 놓친 일 처리 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);

  -- B 는 다음 주부터 시작 → 「아직 시작 전」
  perform public.complete_onboarding(jsonb_set(payload, '{firstDate}', '"2026-12-28"'));
  v := public.today_view(t, wf, wt, t, '2027-01-03');
  i := i + 1; insert into td_result values (i, 'B: 첫 배치일이 다음 주 → notStarted (칸 6개)',
    case when v -> 'notStarted' = '{"firstDate":"2026-12-28","count":6}' then 'PASS' else 'FAIL' end, v ->> 'notStarted');

  -- ── 로그인 안 한 사람 ──
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform public.today_view(t, wf, wt, t);
    ok := true;
  exception when others then ok := false;
  end;
  i := i + 1; insert into td_result values (i, '로그인 안 함: 오늘 보기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  reset role;
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from td_result order by no;
