-- 차곡 — ④ 목표 함수 테스트 (목록 · 상세 · 만들기 · 고치기 · 지우기 · 되돌리기)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다. 「오늘」은 2026-12-23(수)로 고정해 넘긴다.
--   A: 영어 회화(12/14 ~ 3/16) — 쉐도잉(월수금) · 단어(화목) · 복습(일)
--   이번 주 12/21 ~ 12/27

drop table if exists pg_temp.gl_result;
create temp table gl_result (no int, test text, result text, detail text);
grant all on gl_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a4';
  b uuid := '00000000-0000-4000-a000-0000000000b4';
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
  g1 uuid;
  g2 uuid;
  g3 uuid;
  s1 uuid;
  s2 uuid;
  sn uuid;
  c1 uuid;
  c2 uuid;
  c3 uuid;
  cn uuid;
  ck uuid;
  n int;
  n2 int;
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
  select id into s1 from public.sub_goals where name = '일상 표현 익히기';
  select id into s2 from public.sub_goals where name = '단어 늘리기';
  select id into c1 from public.checklists where name = '쉐도잉 20분';
  select id into c2 from public.checklists where name = '단어 20개';
  select id into c3 from public.checklists where name = '한 주 복습';

  -- 목록: 이번 주 6칸 중 0
  v := public.goal_list(wf, wt, t);
  i := i + 1; insert into gl_result values (i, '목록: 목표 1개 · 이번 주 0% · 기간 · 추천 표시',
    case when jsonb_array_length(v) = 1 and v -> 0 ->> 'rate' = '0' and v -> 0 ->> 'start' = '2026-12-14'
          and v -> 0 ->> 'end' = '2027-03-16' and v -> 0 ->> 'sampleId' = 'english' and v -> 0 ->> 'n' = '1' then 'PASS' else 'FAIL' end, v::text);
  perform public.today_check(t, c1, true, null, t);
  v := public.goal_list(wf, wt, t);
  i := i + 1; insert into gl_result values (i, '오늘 하나 체크 → 이번 주 1/6 = 17% (오늘 화면 「목표별」과 같은 값)',
    case when v -> 0 ->> 'rate' = '17' and (public.today_view(t, wf, wt, t) -> 'goals' -> 0 ->> 'rate') = '17' then 'PASS' else 'FAIL' end, v -> 0 ->> 'rate');

  -- 상세: 시작 ~ 오늘 누적 (12/14 ~ 12/23 = 9칸 중 1) · 세부목표별
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '상세: 누적 1/9 = 11% · 세부목표 2 · 체크리스트 3 · 기록 1',
    case when v -> 'goal' ->> 'rate' = '11' and jsonb_array_length(v -> 'subGoals') = 2
          and v -> 'counts' ->> 'sub' = '2' and v -> 'counts' ->> 'check' = '3' and v -> 'counts' ->> 'log' = '1' then 'PASS' else 'FAIL' end, v ->> 'counts');
  i := i + 1; insert into gl_result values (i, '세부목표 누적: 일상 표현 1/6 = 17% · 단어 0/3 = 0%',
    case when v -> 'subGoals' -> 0 ->> 'name' = '일상 표현 익히기' and v -> 'subGoals' -> 0 ->> 'rate' = '17'
          and v -> 'subGoals' -> 1 ->> 'rate' = '0' then 'PASS' else 'FAIL' end,
    (v -> 'subGoals' -> 0 ->> 'rate') || ' / ' || (v -> 'subGoals' -> 1 ->> 'rate'));
  i := i + 1; insert into gl_result values (i, '체크리스트: 이름 · 요일 · 횟수',
    case when v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'name' = '쉐도잉 20분'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 -> 'days' = '["mon", "wed", "fri"]'::jsonb
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'count' = '3' then 'PASS' else 'FAIL' end, v -> 'subGoals' -> 0 ->> 'checklists');

  -- 만들기
  r := public.goal_create('{"name":"  독서 챌린지 ","n":2,"category":"reading","start":"2026-12-23","end":"2027-01-31"}');
  g2 := (r ->> 'id')::uuid;
  v := public.goal_list(wf, wt, t);
  i := i + 1; insert into gl_result values (i, '목표 만들기 → 목록 2개 · 이름 앞뒤 빈칸 정리 · 예정 없음(null)',
    case when jsonb_array_length(v) = 2 and exists (select 1 from jsonb_array_elements(v) x where x ->> 'id' = g2::text
          and x ->> 'name' = '독서 챌린지' and x -> 'rate' = 'null'::jsonb and x -> 'sampleId' = 'null'::jsonb) then 'PASS' else 'FAIL' end, v::text);
  begin
    perform public.goal_create('{"name":"분야 없음","n":3,"start":"2026-12-23","end":"2027-01-31"}');
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into gl_result values (i, '분야 없이 만들기 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);
  begin
    perform public.goal_create('{"name":"색 9","n":9,"category":"life","start":"2026-12-23","end":"2027-01-31"}');
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into gl_result values (i, '없는 색(9) → 막힘', case when not ok and err like '23%' then 'PASS' else 'FAIL' end, err);
  begin
    perform public.goal_create('{"name":"거꾸로","n":3,"category":"life","start":"2027-01-31","end":"2026-12-23"}');
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into gl_result values (i, '끝날이 시작일보다 앞 → 막힘', case when not ok and err like '23%' then 'PASS' else 'FAIL' end, err);

  -- 세부목표 · 체크리스트 만들기
  r := public.sub_goal_create(g2, '{"name":"매일 읽기","start":null,"end":null}');
  sn := (r ->> 'id')::uuid;
  r := public.checklist_create(sn, '{"name":"10쪽 읽기","repeat":"days","days":["fri","mon","fri"],"count":3}', t);
  cn := (r ->> 'id')::uuid;
  v := public.goal_detail(g2, t);
  i := i + 1; insert into gl_result values (i, '세부목표 기간 없음 → 목표 기간 · 요일 정리(월 · 금) · 횟수 2',
    case when v -> 'subGoals' -> 0 ->> 'start' = '2026-12-23' and v -> 'subGoals' -> 0 ->> 'end' = '2027-01-31'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 -> 'days' = '["mon", "fri"]'::jsonb
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'count' = '2' then 'PASS' else 'FAIL' end, v ->> 'subGoals');
  select count(*) into n from public.blocks where checklist_id = cn and date < t;
  select count(*) into n2 from public.blocks where checklist_id = cn and date = '2026-12-25';
  i := i + 1; insert into gl_result values (i, '새 체크리스트 → 오늘부터 칸 (지난 날 0 · 금 12/25 1)',
    case when n = 0 and n2 = 1 and not exists (select 1 from public.blocks where checklist_id = cn and date > '2027-01-31') then 'PASS' else 'FAIL' end, n || ' / ' || n2);
  r := public.checklist_create(sn, '{"name":"서평 쓰기","repeat":"count","days":["mon"],"count":2}', t);
  v := public.week_view(wf, wt, t);
  i := i + 1; insert into gl_result values (i, '주 n회 체크리스트 → 칸 없이 트레이에 주 2회',
    case when exists (select 1 from jsonb_array_elements(v -> 'tray') x where x ->> 'id' = 'tc-' || (r ->> 'id') and x ->> 'total' = '2')
          and not exists (select 1 from public.blocks where checklist_id = (r ->> 'id')::uuid) then 'PASS' else 'FAIL' end, v ->> 'tray');

  -- 체크리스트 요일 바꾸기: 쉐도잉 월수금 → 월 · 토
  --   오늘(수) 완료한 칸 · 지난 칸은 그대로 · 금 칸은 사라지고 토 칸이 생긴다 · 시간 정해 둔 월 칸은 그대로
  update public.blocks set time = '07:00' where checklist_id = c1 and date = '2026-12-28';
  select count(*) into n from public.blocks where checklist_id = c1 and date < t;
  perform public.checklist_update(c1, '{"name":"쉐도잉 30분","repeat":"days","days":["sat","mon"],"count":3}', t);
  select count(*) into n2 from public.blocks where checklist_id = c1 and date < t;
  i := i + 1; insert into gl_result values (i, '요일 바꾸기 → 지난 칸 그대로',
    case when n = n2 and n > 0 then 'PASS' else 'FAIL' end, n || ' → ' || n2);
  i := i + 1; insert into gl_result values (i, '요일 바꾸기 → 오늘 완료한 칸은 남음',
    case when exists (select 1 from public.blocks where checklist_id = c1 and date = t and done_at is not null) then 'PASS' else 'FAIL' end, null);
  i := i + 1; insert into gl_result values (i, '요일 바꾸기 → 금 12/25 없어지고 토 12/26 생김',
    case when not exists (select 1 from public.blocks where checklist_id = c1 and date = '2026-12-25')
          and exists (select 1 from public.blocks where checklist_id = c1 and date = '2026-12-26')
          and not exists (select 1 from public.blocks where checklist_id = c1 and date > t and extract(isodow from date) not in (1, 6)) then 'PASS' else 'FAIL' end, null);
  i := i + 1; insert into gl_result values (i, '요일 바꾸기 → 남는 요일(월) 칸은 시간까지 그대로',
    case when (select time from public.blocks where checklist_id = c1 and date = '2026-12-28') = '07:00' then 'PASS' else 'FAIL' end, null);
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '고친 이름 · 요일(월 · 토) · 횟수 2 가 상세에 보임',
    case when v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'name' = '쉐도잉 30분'
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 -> 'days' = '["mon", "sat"]'::jsonb
          and v -> 'subGoals' -> 0 -> 'checklists' -> 0 ->> 'count' = '2' then 'PASS' else 'FAIL' end, v -> 'subGoals' -> 0 ->> 'checklists');

  -- 요일 고정 → 주 n회: 앞으로 칸은 사라지고 트레이로
  perform public.checklist_update(c3, '{"name":"한 주 복습","repeat":"count","days":[],"count":1}', t);
  i := i + 1; insert into gl_result values (i, '요일 고정 → 주 n회: 앞으로 칸 없음 · 지난 일요일 칸은 그대로',
    case when not exists (select 1 from public.blocks where checklist_id = c3 and date >= t)
          and exists (select 1 from public.blocks where checklist_id = c3 and date = '2026-12-20') then 'PASS' else 'FAIL' end, null);

  -- 목표 고치기: 분야 그대로면 추천 표시 유지 · 바꾸면 지움
  perform public.goal_update(g1, '{"name":"영어 회화","n":4,"category":"study","start":"2026-12-14","end":"2027-03-16"}', t);
  select sample_id into err from public.goals where id = g1;
  i := i + 1; insert into gl_result values (i, '분야 그대로 고치기 → 추천 표시 유지 · 이름 · 색 바뀜',
    case when err = 'english' and (select name from public.goals where id = g1) = '영어 회화' and (select color_n from public.goals where id = g1) = 4 then 'PASS' else 'FAIL' end, err);
  perform public.goal_update(g1, '{"name":"영어 회화","n":4,"category":"life","start":"2026-12-14","end":"2027-03-16"}', t);
  i := i + 1; insert into gl_result values (i, '분야 바꾸기 → 추천 표시 지움',
    case when (select sample_id from public.goals where id = g1) is null and (select category from public.goals where id = g1) = 'life' then 'PASS' else 'FAIL' end, null);

  -- 목표 기간 줄이기 → 늘리기
  select count(*) into n from public.blocks where checklist_id = c2 and date < t;
  perform public.goal_update(g1, '{"name":"영어 회화","n":4,"category":"life","start":"2026-12-14","end":"2027-01-10"}', t);
  i := i + 1; insert into gl_result values (i, '기간 줄이기(1/10) → 그 뒤 자동 칸 없음',
    case when not exists (select 1 from public.blocks b join public.checklists c on c.id = b.checklist_id join public.sub_goals s on s.id = c.sub_goal_id
                           where s.goal_id = g1 and b.date > '2027-01-10') then 'PASS' else 'FAIL' end, null);
  perform public.goal_update(g1, '{"name":"영어 회화","n":4,"category":"life","start":"2026-12-14","end":"2027-02-28"}', t);
  select count(*) into n2 from public.blocks where checklist_id = c2 and date < t;
  i := i + 1; insert into gl_result values (i, '기간 늘리기(2/28) → 새 칸 생김 · 지난 칸 그대로',
    case when exists (select 1 from public.blocks where checklist_id = c2 and date between '2027-02-01' and '2027-02-28')
          and not exists (select 1 from public.blocks where checklist_id = c2 and date > '2027-02-28') and n = n2 then 'PASS' else 'FAIL' end, n || ' → ' || n2);

  -- 세부목표 고치기
  perform public.sub_goal_update(s2, '{"name":"단어 500개","start":"2026-12-14","end":"2027-01-31"}');
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '세부목표 이름 · 기간 고치기',
    case when v -> 'subGoals' -> 1 ->> 'name' = '단어 500개' and v -> 'subGoals' -> 1 ->> 'end' = '2027-01-31' then 'PASS' else 'FAIL' end, v -> 'subGoals' -> 1 ->> 'name');

  -- 지우기 · 되돌리기: 단어(체크리스트)를 먼저 따로 지우고 → 세부목표 「단어 500개」 를 지운다
  perform public.item_delete(c2);
  perform public.item_delete(s2);
  perform public.item_delete(s2); -- 두 번 눌러도 그대로
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '세부목표 지우기 → 상세에서 빠짐 · 수 1 · 체크리스트 2',
    case when jsonb_array_length(v -> 'subGoals') = 1 and v -> 'counts' ->> 'sub' = '1' and v -> 'counts' ->> 'check' = '2' then 'PASS' else 'FAIL' end, v ->> 'counts');
  i := i + 1; insert into gl_result values (i, '지운 것 칸은 주간 계획에서 안 보임',
    case when not exists (select 1 from jsonb_array_elements(public.week_view(wf, wt, t) -> 'blocks') x where x ->> 'item' = c2::text) then 'PASS' else 'FAIL' end, null);
  perform public.item_restore(s2);
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '세부목표 되돌리기 → 다시 보임 · 따로 지운 체크리스트(단어)는 그대로 지워짐',
    case when jsonb_array_length(v -> 'subGoals') = 2 and jsonb_array_length(v -> 'subGoals' -> 1 -> 'checklists') = 0 then 'PASS' else 'FAIL' end, v ->> 'counts');
  perform public.item_restore(c2);
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '체크리스트 되돌리기 → 다시 보임 · 지난 기록도 다시 셈',
    case when jsonb_array_length(v -> 'subGoals' -> 1 -> 'checklists') = 1 and v -> 'counts' ->> 'check' = '3' then 'PASS' else 'FAIL' end, v ->> 'counts');
  perform public.item_delete(s1);
  perform public.item_restore(s1);
  v := public.goal_detail(g1, t);
  i := i + 1; insert into gl_result values (i, '세부목표째 지웠다 되돌리면 그 아래 체크리스트도 함께 돌아옴',
    case when jsonb_array_length(v -> 'subGoals' -> 0 -> 'checklists') = 2 then 'PASS' else 'FAIL' end, v -> 'subGoals' -> 0 ->> 'checklists');
  begin
    perform public.item_delete(gen_random_uuid());
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into gl_result values (i, '없는 항목 지우기 → 찾을 수 없음', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);

  -- 끝난 목표는 목록에 없다 (지난 목표 화면으로) · 상세는 열린다
  r := public.goal_create('{"name":"지난 목표","n":5,"category":"other","start":"2026-11-01","end":"2026-12-20"}');
  g3 := (r ->> 'id')::uuid;
  v := public.goal_list(wf, wt, t);
  i := i + 1; insert into gl_result values (i, '끝난 목표는 진행 중 목록에서 빠짐 · 상세는 열림',
    case when not exists (select 1 from jsonb_array_elements(v) x where x ->> 'id' = g3::text)
          and public.goal_detail(g3, t) -> 'goal' ->> 'name' = '지난 목표' then 'PASS' else 'FAIL' end, jsonb_array_length(v)::text);

  -- 목표 지우기 → 세부목표 · 체크리스트 · 칸까지 사라짐
  perform public.goal_delete(g2);
  i := i + 1; insert into gl_result values (i, '목표 지우기 → 아래 항목 · 칸 모두 사라짐',
    case when not exists (select 1 from public.goals where id = g2) and not exists (select 1 from public.sub_goals where id = sn)
          and not exists (select 1 from public.blocks where checklist_id = cn) then 'PASS' else 'FAIL' end, null);
  begin
    perform public.goal_delete(g2);
    ok := true;
  exception when others then ok := false; err := sqlstate;
  end;
  i := i + 1; insert into gl_result values (i, '이미 지운 목표 다시 지우기 → 찾을 수 없음', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);

  -- ── B: A 의 것은 보이지도 바뀌지도 않는다 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  i := i + 1; insert into gl_result values (i, 'B: 목록 비어 있음', case when jsonb_array_length(public.goal_list(wf, wt, t)) = 0 then 'PASS' else 'FAIL' end, null);
  begin perform public.goal_detail(g1, t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 목표 상세 → 찾을 수 없음', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);
  begin perform public.goal_update(g1, '{"name":"남의 것","n":1,"category":"study"}', t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 목표 고치기 → 막힘', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);
  begin perform public.goal_delete(g1); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 목표 지우기 → 막힘', case when not ok and err = 'P0002' then 'PASS' else 'FAIL' end, err);
  begin perform public.sub_goal_create(g1, '{"name":"끼어들기"}'); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 목표에 세부목표 추가 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  begin perform public.checklist_create(s1, '{"name":"끼어들기","repeat":"days","days":["mon"]}', t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 세부목표에 체크리스트 추가 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  begin perform public.checklist_update(c1, '{"name":"남의 것","repeat":"days","days":["mon"]}', t); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 체크리스트 고치기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  begin perform public.item_delete(s1); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into gl_result values (i, 'B: A 의 세부목표 지우기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, err);
  reset role;
  i := i + 1; insert into gl_result values (i, 'B 가 시도한 뒤에도 A 의 목표 · 세부목표 · 체크리스트 그대로',
    case when (select name from public.goals where id = g1) = '영어 회화' and (select deleted_at from public.sub_goals where id = s1) is null
          and (select name from public.checklists where id = c1) = '쉐도잉 30분' then 'PASS' else 'FAIL' end, null);

  -- ── 로그인 안 한 사람 ──
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin perform public.goal_list(wf, wt, t); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into gl_result values (i, '로그인 안 함: 목표 목록 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);
  begin perform public.goal_create('{"name":"x","n":1,"category":"life","start":"2026-12-23","end":"2027-01-31"}'); ok := true; exception when others then ok := false; end;
  i := i + 1; insert into gl_result values (i, '로그인 안 함: 목표 만들기 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  reset role;
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from gl_result order by no;
