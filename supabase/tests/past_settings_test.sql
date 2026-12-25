-- 차곡 — ⑥ 지난 목표 · 탈퇴 함수 테스트 (past_goal_list · past_goal_detail · goal_restart · withdraw_summary · delete_my_account)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다(탈퇴 시험이 직접 지운다). 「오늘」은 2026-12-23(수)로 고정해 넘긴다.
--   A: 영어 회화(11/2 ~ 12/20, 끝난 목표) — 쉐도잉(월수금) · 단어(화목) · 복습(일) = 7주 × 6칸 = 42칸

drop table if exists pg_temp.ps_result;
create temp table ps_result (no int, test text, result text, detail text);
grant all on ps_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a6';
  b uuid := '00000000-0000-4000-a000-0000000000b6';
  t date := '2026-12-23';
  payload jsonb := '{
    "goal": { "name": "영어 회화 늘리기", "n": 3, "category": "study", "sampleId": "english" },
    "period": { "start": "2026-11-02", "end": "2026-12-20" },
    "subs": [ { "id": "s1", "name": "일상 표현 익히기" }, { "id": "s2", "name": "단어 늘리기" } ],
    "checklists": [
      { "id": "c1", "name": "쉐도잉 20분", "sub": "s1", "days": ["mon", "wed", "fri"] },
      { "id": "c2", "name": "단어 20개", "sub": "s2", "days": ["tue", "thu"] },
      { "id": "c3", "name": "한 주 복습", "sub": "s1", "days": ["sun"] }
    ],
    "firstDate": "2026-11-02"
  }';
  v jsonb;
  r jsonb;
  g1 uuid;
  g2 uuid;
  gn uuid;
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
  select id into g1 from public.goals where name = '영어 회화 늘리기';
  select id into c1 from public.checklists where name = '쉐도잉 20분';
  select id into c2 from public.checklists where name = '단어 20개';
  perform public.today_check('2026-11-02', c1, true, null, t);
  perform public.today_check('2026-11-04', c1, true, null, t);
  r := public.goal_create('{"name":"진행 중 목표","n":1,"category":"life","start":"2026-12-21","end":"2027-01-31"}');
  g2 := (r ->> 'id')::uuid;

  -- 지난 목표 목록
  v := public.past_goal_list(t);
  i := i + 1; insert into ps_result values (i, '지난 목표: 끝난 목표만 1개 · 최종 2/42 = 5%',
    case when jsonb_array_length(v) = 1 and v -> 0 ->> 'id' = g1::text and v -> 0 ->> 'rate' = '5'
          and v -> 0 ->> 'end' = '2026-12-20' and v -> 0 ->> 'sampleId' = 'english' then 'PASS' else 'FAIL' end, v::text);
  i := i + 1; insert into ps_result values (i, '진행 중 목록에는 지난 목표가 없음',
    case when not exists (select 1 from jsonb_array_elements(public.goal_list('2026-12-21', '2026-12-27', t)) x where x ->> 'id' = g1::text) then 'PASS' else 'FAIL' end, null);

  -- 지난 목표 상세
  v := public.past_goal_detail(g1, t);
  i := i + 1; insert into ps_result values (i, '상세: 세부목표 2 · 체크리스트 3 · 기록 2 · 링 5%',
    case when v -> 'counts' ->> 'sub' = '2' and v -> 'counts' ->> 'check' = '3' and v -> 'counts' ->> 'log' = '2'
          and v -> 'goal' ->> 'rate' = '5' then 'PASS' else 'FAIL' end, v ->> 'counts');
  i := i + 1; insert into ps_result values (i, '상세: 체크리스트별 기록 (쉐도잉 2/21 · 복습 0/7 · 단어 0/14)',
    case when v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'name' = '쉐도잉 20분'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'total' = '21' and v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'done' = '2'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 1 ->> 'total' = '7'
          and v -> 'subGoals' -> 1 -> 'checklists' -> 0 ->> 'total' = '14' then 'PASS' else 'FAIL' end, v ->> 'subGoals');

  -- 다시 시작: 지운 체크리스트(단어)는 가져오지 않는다 · 이름을 비우면 원래 이름
  perform public.item_delete(c2);
  r := public.goal_restart(g1, '{"name":"","start":"2026-12-21","end":"2027-02-28"}', t);
  gn := (r ->> 'id')::uuid;
  i := i + 1; insert into ps_result values (i, '다시 시작 → 새 목표: 원래 이름 · 색 · 분야 · 추천 표시 · 원래 목표 기록 · 새 기간',
    case when (select name from public.goals where id = gn) = '영어 회화 늘리기' and (select color_n from public.goals where id = gn) = 3
          and (select category from public.goals where id = gn) = 'study' and (select sample_id from public.goals where id = gn) = 'english'
          and (select restarted_from from public.goals where id = gn) = g1
          and (select start_date from public.goals where id = gn) = '2026-12-21' and (select end_date from public.goals where id = gn) = '2027-02-28' then 'PASS' else 'FAIL' end, null);
  v := public.goal_detail(gn, t);
  i := i + 1; insert into ps_result values (i, '다시 시작 → 세부목표 2 · 체크리스트 2(지운 단어 제외) · 반복 규칙 그대로',
    case when v -> 'counts' ->> 'sub' = '2' and v -> 'counts' ->> 'check' = '2'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 -> 'days' = '["mon", "wed", "fri"]'::jsonb
          and v -> 'subGoals' -> 0 ->> 'start' = '2026-12-21' and v -> 'subGoals' -> 1 -> 'checklists' = '[]'::jsonb then 'PASS' else 'FAIL' end, v ->> 'counts');
  select count(*) into n from public.blocks b join public.checklists c on c.id = b.checklist_id join public.sub_goals s on s.id = c.sub_goal_id
   where s.goal_id = gn and b.date < t;
  i := i + 1; insert into ps_result values (i, '다시 시작 → 기록은 가져오지 않음 · 칸은 오늘부터 (지난 날 0 · 오늘 수요일 1)',
    case when n = 0 and v -> 'counts' ->> 'log' = '0'
          and exists (select 1 from public.blocks b join public.checklists c on c.id = b.checklist_id join public.sub_goals s on s.id = c.sub_goal_id
                       where s.goal_id = gn and b.date = t) then 'PASS' else 'FAIL' end, n::text);
  v := public.goal_list('2026-12-21', '2026-12-27', t);
  i := i + 1; insert into ps_result values (i, '다시 시작한 목표가 진행 중 목록 맨 위',
    case when v -> 0 ->> 'id' = gn::text and jsonb_array_length(v) = 2 then 'PASS' else 'FAIL' end, v -> 0 ->> 'name');
  i := i + 1; insert into ps_result values (i, '원래 지난 목표는 그대로 남음',
    case when jsonb_array_length(public.past_goal_list(t)) = 1 then 'PASS' else 'FAIL' end, null);
  begin
    perform public.goal_restart(g1, '{"name":"x"}', t);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into ps_result values (i, '기간 없이 다시 시작 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);

  -- 탈퇴 요약
  v := public.withdraw_summary(t);
  i := i + 1; insert into ps_result values (i, '탈퇴 요약: 진행 중 2 · 지난 1 · 세부목표 4 · 체크리스트 4 · 기록 2',
    case when v ->> 'goals' = '2' and v ->> 'past' = '1' and v ->> 'subs' = '4' and v ->> 'checklists' = '4' and v ->> 'records' = '2'
          and (v ->> 'placements')::int > 0 then 'PASS' else 'FAIL' end, v::text);

  -- ── B: A 의 것은 보이지도 바뀌지도 않는다 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  i := i + 1; insert into ps_result values (i, 'B: 지난 목표 없음', case when public.past_goal_list(t) = '[]'::jsonb then 'PASS' else 'FAIL' end, null);
  begin perform public.past_goal_detail(g1, t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into ps_result values (i, 'B: A 의 지난 목표 상세 → 찾을 수 없음', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);
  begin perform public.goal_restart(g1, '{"start":"2026-12-21","end":"2027-01-31"}', t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into ps_result values (i, 'B: A 의 목표 다시 시작 → 막힘', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);
  v := public.withdraw_summary(t);
  i := i + 1; insert into ps_result values (i, 'B: 탈퇴 요약 모두 0',
    case when v ->> 'goals' = '0' and v ->> 'past' = '0' and v ->> 'placements' = '0' and v ->> 'records' = '0' then 'PASS' else 'FAIL' end, v::text);

  -- B 탈퇴 → B 만 사라지고 A 는 그대로
  perform public.delete_my_account();
  reset role;
  i := i + 1; insert into ps_result values (i, 'B 탈퇴 → B 계정 · 프로필 사라짐 · A 는 그대로',
    case when not exists (select 1 from auth.users where id = b) and not exists (select 1 from public.profiles where id = b)
          and exists (select 1 from auth.users where id = a) and (select count(*) from public.goals where user_id = a) = 3 then 'PASS' else 'FAIL' end, null);

  -- ── 로그인 안 한 사람은 탈퇴 함수를 부를 수 없다 ──
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin perform public.delete_my_account(); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into ps_result values (i, '로그인 안 함: 탈퇴 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);
  begin perform public.past_goal_list(t); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into ps_result values (i, '로그인 안 함: 지난 목표 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);
  reset role;
  i := i + 1; insert into ps_result values (i, '로그인 안 한 시도 뒤에도 A 계정 그대로', case when exists (select 1 from auth.users where id = a) then 'PASS' else 'FAIL' end, null);

  -- ── A 탈퇴 → 모든 기록이 함께 사라진다 ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  perform public.delete_my_account();
  reset role;
  i := i + 1; insert into ps_result values (i, 'A 탈퇴 → 계정 · 프로필 · 목표 · 세부목표 · 체크리스트 · 칸 · 트레이 · 기록 모두 0',
    case when not exists (select 1 from auth.users where id = a) and not exists (select 1 from public.profiles where id = a)
          and not exists (select 1 from public.goals where user_id = a) and not exists (select 1 from public.sub_goals where user_id = a)
          and not exists (select 1 from public.checklists where user_id = a) and not exists (select 1 from public.blocks where user_id = a)
          and not exists (select 1 from public.tray_entries where user_id = a) and not exists (select 1 from public.week_confirms where user_id = a)
          and not exists (select 1 from public.events where user_id = a) then 'PASS' else 'FAIL' end, null);

  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from ps_result order by no;
