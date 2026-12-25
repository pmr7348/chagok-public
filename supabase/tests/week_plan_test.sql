-- 차곡 — ③ 주간 계획 함수 테스트 (week_view · week_place · week_move · week_unplace · week_confirm)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다. 「오늘」은 2026-12-23(수)로 고정해 넘긴다.
--   A: 쉐도잉(월수금) · 단어(화목) · 복습(일) 요일 고정 + 스트레칭 주 3회(트레이)
--   이번 주 12/21 ~ 12/27 · 다음 주 12/28 ~ 1/3

drop table if exists pg_temp.wp_result;
create temp table wp_result (no int, test text, result text, detail text);
grant all on wp_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a3';
  b uuid := '00000000-0000-4000-a000-0000000000b3';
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
  r jsonb;
  c1 uuid;
  c2 uuid;
  c4 uuid;
  s1 uuid;
  blk uuid;
  tid text;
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
  select id into s1 from public.sub_goals where name = '일상 표현 익히기';
  insert into public.checklists (sub_goal_id, name, repeat, days, count, active_from) values (s1, '스트레칭 10분', 'count', '{}', 3, '2026-12-14') returning id into c4;

  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '이번 주: 요일 칸 6 · 7일 · 남은 날 5 · 확인 안 함',
    case when jsonb_array_length(v -> 'blocks') = 6 and v ->> 'autoCount' = '6' and jsonb_array_length(v -> 'days') = 7
          and v ->> 'daysLeft' = '5' and v ->> 'planConfirmed' = 'false' and v ->> 'weekStart' = '2026-12-21' then 'PASS' else 'FAIL' end,
    (v -> 'blocks') ->> 0);
  i := i + 1; insert into wp_result values (i, '트레이: 스트레칭 주 3회 · 아직 0 · 새 주(fresh-week)',
    case when jsonb_array_length(v -> 'tray') = 1 and v -> 'tray' -> 0 ->> 'id' = 'tc-' || c4 and v -> 'tray' -> 0 ->> 'total' = '3'
          and v -> 'tray' -> 0 ->> 'placed' = '0' and v ->> 'mode' = 'fresh-week' then 'PASS' else 'FAIL' end, v ->> 'tray');
  i := i + 1; insert into wp_result values (i, '지난 날 칸 = 놓침 · 요약 놓침 2',
    case when v -> 'blocks' -> 0 ->> 'state' = 'missed' and v -> 'summary' ->> 'missed' = '2' then 'PASS' else 'FAIL' end, v ->> 'summary');

  -- 놓기: 시간 없이 목 · 토 → 빈 시간(20:00)
  r := public.week_place('tc-' || c4, c4, array['2026-12-24', '2026-12-26']::date[], null, wf, wt, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '놓기 2칸 → ids 2 · 트레이 2/3 · 기본 모드',
    case when jsonb_array_length(r -> 'ids') = 2 and v -> 'tray' -> 0 ->> 'placed' = '2' and v ->> 'mode' = 'default'
          and jsonb_array_length(v -> 'blocks') = 8 then 'PASS' else 'FAIL' end, r::text);
  select count(*) into n from public.blocks where checklist_id = c4 and time = '20:00' and source = 'count';
  i := i + 1; insert into wp_result values (i, '시간 없이 놓으면 빈 시간 20:00', case when n = 2 then 'PASS' else 'FAIL' end, n || '칸');
  i := i + 1; insert into wp_result values (i, '그 날 다음 빈 시간 = 18:00', case when public.free_slot('2026-12-24') = '18:00' then 'PASS' else 'FAIL' end, public.free_slot('2026-12-24')::text);

  begin
    perform public.week_place('tc-' || c4, c4, array['2026-12-25', '2026-12-27']::date[], null, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '주 3회 넘게 놓기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);
  begin
    perform public.week_place('tc-' || c4, c4, array['2026-12-22']::date[], null, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '지난 날에 놓기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);
  begin
    perform public.week_place('tc-' || c4, c4, array['2026-12-28']::date[], null, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '다른 주 날짜에 놓기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 시간 정해 놓기 → 주 3회를 다 놓아 트레이 비움
  perform public.week_place('tc-' || c4, c4, array['2026-12-25']::date[], '07:30', wf, wt, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '시간 정해 놓기 07:30 · 트레이 비고 기본 모드',
    case when exists (select 1 from jsonb_array_elements(v -> 'blocks') x where x ->> 'date' = '2026-12-25' and x ->> 'time' = '07:30')
          and jsonb_array_length(v -> 'tray') = 0 and v ->> 'mode' = 'default' then 'PASS' else 'FAIL' end, null);

  -- 옮기기 · 되돌리기
  select id into blk from public.blocks where checklist_id = c4 and date = '2026-12-24';
  perform public.week_move(blk, '2026-12-27', false, wf, wt, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '옮기기 목 → 일: 목 1칸 · 일 2칸',
    case when v -> 'days' -> 3 ->> 'planned' = '1' and v -> 'days' -> 6 ->> 'planned' = '2' then 'PASS' else 'FAIL' end, null);
  perform public.week_move(blk, '2026-12-24', true, wf, wt, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '옮기기 되돌리기 → 목 2칸 · 일 1칸',
    case when v -> 'days' -> 3 ->> 'planned' = '2' and v -> 'days' -> 6 ->> 'planned' = '1' then 'PASS' else 'FAIL' end, null);
  begin
    perform public.week_move(blk, '2026-12-22', false, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '지난 날로 옮기기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 배치 취소: 주 n회 칸 → 트레이 계산으로 돌아옴 · 되돌리기
  perform public.week_unplace(blk, false, wf, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '주 n회 칸 취소 → 트레이 스트레칭 2/3',
    case when jsonb_array_length(v -> 'tray') = 1 and v -> 'tray' -> 0 ->> 'placed' = '2' then 'PASS' else 'FAIL' end, v ->> 'tray');
  perform public.week_unplace(blk, true, wf, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, '취소 되돌리기 → 트레이 비움', case when jsonb_array_length(v -> 'tray') = 0 then 'PASS' else 'FAIL' end, null);

  -- 배치 취소: 요일 고정 칸 → 「돌아온 것」 줄 → 다른 날에 다시 놓기
  select id into blk from public.blocks where checklist_id = c1 and date = '2026-12-25' and source = 'auto';
  perform public.week_unplace(blk, false, wf, t);
  v := public.week_view(wf, wt, t);
  tid := v -> 'tray' -> 0 ->> 'id';
  i := i + 1; insert into wp_result values (i, '요일 칸 취소 → 트레이에 돌아옴(tr-) 1회',
    case when jsonb_array_length(v -> 'tray') = 1 and tid like 'tr-%' and v -> 'tray' -> 0 ->> 'total' = '1' and v -> 'tray' -> 0 ->> 'item' = c1::text then 'PASS' else 'FAIL' end, tid);
  r := public.week_place(tid, c1, array['2026-12-27']::date[], null, wf, wt, t);
  v := public.week_view(wf, wt, t);
  select count(*) into n from public.blocks where checklist_id = c1 and date = '2026-12-27' and source = 'returned';
  i := i + 1; insert into wp_result values (i, '돌아온 것을 일요일에 놓기 → 트레이 비움',
    case when n = 1 and jsonb_array_length(v -> 'tray') = 0 then 'PASS' else 'FAIL' end, n || '칸');

  -- 지난주 놓친 일 → 다음 주 트레이(넘어옴) → 놓기
  perform public.today_missed('2026-12-22', c2, 'next-week', null, '2026-12-28', t);
  v := public.week_view('2026-12-28', '2027-01-03', t);
  tid := (select x ->> 'id' from jsonb_array_elements(v -> 'tray') x where (x ->> 'carried')::boolean limit 1);
  i := i + 1; insert into wp_result values (i, '다음 주 트레이: 넘어온 단어 1회 (맨 앞)',
    case when v -> 'tray' -> 0 ->> 'id' = tid and tid like 'ty-%' and v -> 'tray' -> 0 ->> 'name' = '단어 20개' then 'PASS' else 'FAIL' end, v ->> 'tray');
  perform public.week_place(tid, c2, array['2026-12-29']::date[], null, '2026-12-28', '2027-01-03', t);
  select count(*) into n from public.blocks where checklist_id = c2 and date = '2026-12-29' and source = 'carried';
  i := i + 1; insert into wp_result values (i, '넘어온 것 놓기 → carried 칸 1', case when n = 1 then 'PASS' else 'FAIL' end, n || '칸');

  select id into blk from public.blocks where checklist_id = c2 and date = '2026-12-29' and source = 'carried';
  begin
    perform public.week_move(blk, '2026-12-26', false, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '다른 주 칸을 이번 주로 끌어오기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 지난 주: 트레이 없음
  v := public.week_view('2026-12-14', '2026-12-20', t);
  i := i + 1; insert into wp_result values (i, '지난 주: 트레이 없음 · 칸은 보임',
    case when jsonb_array_length(v -> 'tray') = 0 and jsonb_array_length(v -> 'blocks') = 6 then 'PASS' else 'FAIL' end, null);

  -- 완료한 칸은 옮기거나 뺄 수 없다
  perform public.today_check(t, c1, true, null, t);
  select id into blk from public.blocks where checklist_id = c1 and date = t;
  begin
    perform public.week_move(blk, '2026-12-26', false, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, '완료한 칸 옮기기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 계획 확인 (두 번 눌러도 한 번)
  perform public.week_confirm(wf);
  perform public.week_confirm(wf);
  v := public.week_view(wf, wt, t);
  reset role;
  select count(*) into n from public.events where user_id = a and name = 'plan_confirm';
  i := i + 1; insert into wp_result values (i, '계획 확인 → 확인됨 · 기록 1번',
    case when v ->> 'planConfirmed' = 'true' and n = 1 then 'PASS' else 'FAIL' end, n || '번');

  -- ── B: A 의 것은 보이지도 바뀌지도 않는다 ──
  select id into blk from public.blocks where checklist_id = c4 and deleted_at is null limit 1; -- A 의 실제 칸 id
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, 'B: A 의 칸 · 트레이 안 보임 → 빈 화면(empty)',
    case when jsonb_array_length(v -> 'blocks') = 0 and jsonb_array_length(v -> 'tray') = 0 and v ->> 'mode' = 'empty' then 'PASS' else 'FAIL' end, v ->> 'mode');
  begin
    perform public.week_place('tc-' || c4, c4, array['2026-12-26']::date[], null, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, 'B: A 의 트레이 놓기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  begin
    perform public.week_move(blk, '2026-12-26', false, wf, wt, t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into wp_result values (i, 'B: A 의 칸 옮기기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);

  -- B: 요일 지정만 있는 주 → 요일 칸 하나를 빼도 「새 주」가 아니다
  perform public.complete_onboarding(payload);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, 'B: 요일 지정만 → auto-only', case when v ->> 'mode' = 'auto-only' then 'PASS' else 'FAIL' end, v ->> 'mode');
  select x.id into blk from public.blocks x where x.date = '2026-12-25' limit 1;
  perform public.week_unplace(blk, false, wf, t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into wp_result values (i, 'B: 주 중간에 칸을 빼면 기본 모드 (새 주 안내 없음)',
    case when v ->> 'mode' = 'default' and jsonb_array_length(v -> 'tray') = 1 then 'PASS' else 'FAIL' end, v ->> 'mode');

  -- ── 로그인 안 한 사람 ──
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform public.week_view(wf, wt, t);
    ok := true;
  exception when others then ok := false;
  end;
  i := i + 1; insert into wp_result values (i, '로그인 안 함: 주간 계획 보기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  reset role;
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from wp_result order by no;
