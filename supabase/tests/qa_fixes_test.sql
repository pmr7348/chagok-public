-- 차곡 — ⑨ QA 개선 테스트 (기간 규칙 · 시간만 바꾸기 · 지난주 놓친 일 · 놓친 일 목록)
-- 20261227000009_qa_fixes.sql 을 먼저 실행한 뒤 붙여 넣고 Run. result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 하나를 잠깐 만들고 끝나면 지운다. 「오늘」은 2026-12-23(수)로 넘긴다. 목표 12/14 ~ 1/31.
drop table if exists pg_temp.qa_result;
create temp table qa_result (no serial, test text, result text, detail text);
grant all on qa_result to authenticated;
grant all on sequence qa_result_no_seq to authenticated;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000d1';
  t date := '2026-12-23';
  wf date := '2026-12-21';
  wt date := '2026-12-27';
  gid uuid; s1 uuid; s2 uuid; c1 uuid; c2 uuid; c3 uuid; blk uuid; b record; v jsonb; n int; ok boolean; old_done int;
begin
  delete from auth.users where id = a;
  insert into auth.users (id, aud, role, raw_user_meta_data) values (a, 'authenticated', 'authenticated', '{"nickname":"A"}');
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  perform public.complete_onboarding('{"goal":{"name":"영어","n":1,"category":"study"},"period":{"start":"2026-12-14","end":"2027-01-31"},
    "subs":[{"id":"s1","name":"표현"},{"id":"s2","name":"단어"}],
    "checklists":[{"id":"c1","name":"쉐도잉","sub":"s1","days":["mon","wed","fri"]},{"id":"c2","name":"단어","sub":"s2","days":["tue","thu","sun"]}],"firstDate":"2026-12-14"}');
  select id into gid from public.goals;
  select id into s1 from public.sub_goals where name = '표현';
  select id into s2 from public.sub_goals where name = '단어';
  select id into c1 from public.checklists where name = '쉐도잉';
  select id into c2 from public.checklists where name = '단어';
  c3 := (public.checklist_create(s1, '{"name":"스트레칭","repeat":"count","count":3,"start":"2026-12-14","end":"2026-12-25"}', t) ->> 'id')::uuid;
  perform public.today_check('2026-12-14', c1, true, null, t);

  -- C-01 체크리스트 기간
  v := public.goal_detail(gid, t);
  insert into qa_result (test, result, detail) select 'C-01 고른 기간이 다시 열어도 그대로', case when x ->> 'end' = '2026-12-25' then 'PASS' else 'FAIL' end, x::text
    from jsonb_array_elements(v -> 'subGoals') s, jsonb_array_elements(s -> 'checklists') x where x ->> 'id' = c3::text;
  perform public.checklist_update(c1, '{"name":"쉐도잉","repeat":"days","days":["mon","wed","fri"],"start":"2026-12-14","end":"2026-12-25"}', t);
  select count(*) into n from public.blocks where checklist_id = c1 and date > '2026-12-25' and deleted_at is null;
  insert into qa_result (test, result, detail) values ('C-01 줄인 기간 뒤의 칸이 없다', case when n = 0 then 'PASS' else 'FAIL' end, n::text);
  perform public.checklist_update(c1, '{"name":"쉐도잉","repeat":"days","days":["mon","wed","fri"],"start":"2026-12-14","end":"2027-01-31"}', t);
  select count(*) into n from public.blocks where checklist_id = c1 and date > '2026-12-25' and deleted_at is null;
  insert into qa_result (test, result, detail) values ('C-01 다시 늘리면 칸이 돌아온다 (12/28 ~ 1/29 = 15)', case when n = 15 then 'PASS' else 'FAIL' end, n::text);

  -- C-02 상위 기간 밖
  begin perform public.sub_goal_update(s1, '{"name":"표현","start":"2027-02-01","end":"2027-02-28"}', t); ok := true; exception when others then ok := false; end;
  insert into qa_result (test, result) values ('C-02 세부목표를 목표 밖으로 → 거절', case when not ok then 'PASS' else 'FAIL' end);
  begin perform public.checklist_create(s1, '{"name":"x","repeat":"days","days":["mon"],"start":"2026-12-14","end":"2027-02-28"}', t); ok := true; exception when others then ok := false; end;
  insert into qa_result (test, result) values ('C-02 체크리스트를 세부목표 밖으로 → 거절', case when not ok then 'PASS' else 'FAIL' end);

  -- C-03 세부목표를 미루면 오늘에서 빠진다 · 지난 완료 기록은 남는다
  perform public.sub_goal_update(s1, '{"name":"표현","start":"2027-01-04","end":"2027-01-31"}', t);
  v := public.today_view(t, wf, wt, t);
  insert into qa_result (test, result, detail) values ('C-03 미룬 세부목표의 할 일은 오늘에 없다', case when jsonb_array_length(v -> 'items') = 0 then 'PASS' else 'FAIL' end, v ->> 'items');
  select count(*) into old_done from public.blocks where checklist_id = c1 and done_at is not null;
  insert into qa_result (test, result, detail) values ('C-03 지난 완료 기록은 그대로', case when old_done = 1 then 'PASS' else 'FAIL' end, old_done::text);
  perform public.sub_goal_update(s1, '{"name":"표현","start":"2026-12-14","end":"2027-01-31"}', t);

  -- 주요목표 기간: 늘리면 끝까지 따르던 하위도 늘고, 줄이면 함께 준다 · 지난날로는 못 바꾼다 (C-02 · C-12)
  perform public.goal_update(gid, '{"name":"영어","n":1,"start":"2026-12-14","end":"2027-02-28"}', t);
  select count(*) into n from public.blocks where checklist_id = c2 and date > '2027-01-31' and deleted_at is null;
  insert into qa_result (test, result, detail) values ('목표를 늘리면 하위와 칸도 는다', case when n = 12 and (select end_date from public.sub_goals where id = s2) = '2027-02-28' then 'PASS' else 'FAIL' end, n::text);
  perform public.goal_update(gid, '{"name":"영어","n":1,"start":"2026-12-14","end":"2026-12-26"}', t);
  select count(*) into n from public.sub_goals where end_date > '2026-12-26';
  insert into qa_result (test, result, detail) values ('목표를 줄이면 하위도 준다', case when n = 0 then 'PASS' else 'FAIL' end, n::text);
  begin perform public.goal_update(gid, '{"name":"영어","n":1,"start":"2026-12-14","end":"2026-12-20"}', t); ok := true; exception when others then ok := false; end;
  insert into qa_result (test, result) values ('C-12 목표일을 지난날로 → 거절', case when not ok then 'PASS' else 'FAIL' end);

  -- B-02 기간 밖 · B-04 시간 (목표 ~12/26)
  v := public.week_view(wf, wt, t);
  insert into qa_result (test, result, detail) values ('주간 계획 응답에 기간 · 목표 id · 자동 여부', case when (v -> 'blocks' -> 0) ?& array['goalId', 'from', 'to', 'auto'] and (v -> 'tray' -> 0) ?& array['goalId', 'from', 'to'] and v ? 'manualCount' then 'PASS' else 'FAIL' end, v ->> 'tray');
  select id into blk from public.blocks where checklist_id = c2 and date = '2026-12-24' and deleted_at is null;
  begin perform public.week_move(blk, '2026-12-27', false, wf, wt, t); ok := true; exception when others then ok := false; end;
  insert into qa_result (test, result) values ('B-02 목표가 끝난 뒤로 옮기기 → 거절', case when not ok then 'PASS' else 'FAIL' end);
  perform public.week_move(blk, '2026-12-24', false, wf, wt, t, true, '10:00');
  select * into b from public.blocks where id = blk;
  insert into qa_result (test, result) values ('B-04 시간만 바꾸기 · 옮긴 표시는 없다', case when b.time = '10:00' and b.prev_date is null then 'PASS' else 'FAIL' end);
  perform public.week_move(blk, '2026-12-25', false, wf, wt, t);
  select * into b from public.blocks where id = blk;
  insert into qa_result (test, result) values ('B-04 날짜만 옮기면 시간은 그대로', case when b.time = '10:00' and b.date = '2026-12-25' then 'PASS' else 'FAIL' end);
  perform public.week_move(blk, '2026-12-24', true, wf, wt, t, true, null);
  select * into b from public.blocks where id = blk;
  insert into qa_result (test, result) values ('B-04 되돌리기 = 원래 날 · 시간 미정', case when b.time is null and b.date = '2026-12-24' and b.prev_date is null then 'PASS' else 'FAIL' end);

  -- D-01 월요일(12/28)에 지난주 놓친 일 · B-30 목록 · B-03 칸 id
  perform public.goal_update(gid, '{"name":"영어","n":1,"start":"2026-12-14","end":"2027-01-31"}', t);
  v := public.today_view('2026-12-28', '2026-12-28', '2027-01-03', '2026-12-28', null, '2026-12-21');
  insert into qa_result (test, result, detail) values ('D-01 월요일에 지난주 놓친 일이 보인다', case when jsonb_array_length(v -> 'missed') > 0 and v -> 'missed' -> 0 ->> 'date' < '2026-12-28' then 'PASS' else 'FAIL' end, jsonb_array_length(v -> 'missed')::text);
  insert into qa_result (test, result, detail) values ('rv-164 놓친 일에 옮길 수 있는 기간', case when v -> 'missed' -> 0 ->> 'from' <= v -> 'missed' -> 0 ->> 'date' and v -> 'missed' -> 0 ->> 'to' >= '2026-12-28' then 'PASS' else 'FAIL' end, v -> 'missed' ->> 0);
  v := public.today_view('2026-12-28', '2026-12-28', '2027-01-03', '2026-12-28');
  insert into qa_result (test, result) values ('D-01 옛 Worker 처럼 부르면 이번 주 것만', case when jsonb_array_length(v -> 'missed') = 0 then 'PASS' else 'FAIL' end);
  v := public.review_week(wf, wt, '2026-12-28');
  insert into qa_result (test, result, detail) values ('B-30 돌아보기 놓친 일 목록 = 놓침 칸 수', case when jsonb_array_length(v -> 'missedItems') = (select count(*) from jsonb_array_elements(v -> 'bars') d, jsonb_array_elements(d -> 'cells') c where c ->> 'state' = 'missed') and jsonb_array_length(v -> 'missedItems') > 0 then 'PASS' else 'FAIL' end, v ->> 'missedItems');
  select id into blk from public.blocks where checklist_id = c2 and date = '2026-12-22';
  perform public.today_missed('2026-12-22', c2, 'move', '2026-12-26', '2026-12-28', t, blk);
  select count(*) into n from public.blocks where from_block = blk and date = '2026-12-26';
  insert into qa_result (test, result) values ('B-03 주간 계획의 놓친 칸을 옮긴다', case when n = 1 then 'PASS' else 'FAIL' end);
  begin perform public.today_missed('2026-12-21', c1, 'move', '2027-02-10', '2026-12-28', t); ok := true; exception when others then ok := false; end;
  insert into qa_result (test, result) values ('B-02 놓친 일도 기간 밖으로는 거절', case when not ok then 'PASS' else 'FAIL' end);
  v := public.month_days('2026-12-20', '2026-12-26', t);
  insert into qa_result (test, result) values ('B-22 월간 할 일에 시간 칸', case when v -> '2026-12-23' -> 'items' -> 0 ? 'time' then 'PASS' else 'FAIL' end);

  reset role;
  delete from auth.users where id = a;
end $$;

select no, test, result, detail from qa_result order by no;
