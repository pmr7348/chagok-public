-- 차곡 — 온보딩 저장 · 요일 고정 칸 자동 생성 테스트
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다.

drop table if exists pg_temp.ob_result;
create temp table ob_result (no int, test text, result text, detail text);
grant all on ob_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a1';
  b uuid := '00000000-0000-4000-a000-0000000000b1';
  payload jsonb := '{
    "goal": { "name": "영어 회화 늘리기", "n": 1, "category": "study", "sampleId": "english" },
    "period": { "start": "2026-12-16", "end": "2027-03-16" },
    "subs": [ { "id": "english-s1", "name": "일상 표현 익히기" }, { "id": "english-s2", "name": "단어 늘리기" } ],
    "checklists": [
      { "id": "c1", "name": "쉐도잉 20분", "sub": "english-s1", "days": ["mon", "wed", "fri"] },
      { "id": "c2", "name": "단어 20개", "sub": "english-s2", "days": ["tue", "thu"] },
      { "id": "c3", "name": "한 주 복습", "sub": "english-s1", "days": ["sun"] }
    ],
    "firstDate": "2026-12-21"
  }';
  res jsonb;
  gid uuid;
  cid uuid;
  n int;
  i int := 0;
  ok boolean;
begin
  delete from auth.users where id in (a, b);
  insert into auth.users (id, aud, role, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', '{"nickname":"A"}'), (b, 'authenticated', 'authenticated', '{"nickname":"B"}');

  -- ── A 가 온보딩을 마친다 ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;

  res := public.complete_onboarding(payload);
  gid := (res ->> 'goal')::uuid;
  i := i + 1; insert into ob_result values (i, '온보딩 저장 → 다음 화면 today', case when res ->> 'next' = 'today' then 'PASS' else 'FAIL' end, res::text);

  select count(*) into n from public.goals where id = gid and sample_id = 'english' and start_date = '2026-12-16';
  i := i + 1; insert into ob_result values (i, '목표 1개 (추천 id · 기간 그대로)', case when n = 1 then 'PASS' else 'FAIL' end, null);

  select count(*) into n from public.sub_goals where goal_id = gid;
  i := i + 1; insert into ob_result values (i, '세부목표 2개', case when n = 2 then 'PASS' else 'FAIL' end, n || '개');

  -- 체크리스트가 고른 세부목표 밑에 들어갔다 (c2 → 단어 늘리기)
  select count(*) into n from public.checklists c join public.sub_goals s on s.id = c.sub_goal_id
   where c.name = '단어 20개' and s.name = '단어 늘리기' and c.count = 2 and c.active_from = '2026-12-21';
  i := i + 1; insert into ob_result values (i, '체크리스트가 고른 세부목표 밑에 · 횟수 = 요일 수', case when n = 1 then 'PASS' else 'FAIL' end, null);

  -- 12/21(월) ~ 3/16(화): 월 13 · 화 13 · 수~일 12 → 월수금 37 + 화목 25 + 일 12 = 74
  select count(*) into n from public.blocks where source = 'auto';
  i := i + 1; insert into ob_result values (i, '자동 칸 74개 (첫 배치일 ~ 목표 끝)', case when n = 74 then 'PASS' else 'FAIL' end, n || '개');

  select count(*) into n from public.blocks where date < '2026-12-21' or date > '2027-03-16';
  i := i + 1; insert into ob_result values (i, '첫 배치일 전 · 목표 끝 뒤에는 칸 없음', case when n = 0 then 'PASS' else 'FAIL' end, n || '개');

  select count(*) into n from public.blocks b join public.checklists c on c.id = b.checklist_id
   where c.name = '쉐도잉 20분' and extract(isodow from b.date) not in (1, 3, 5);
  i := i + 1; insert into ob_result values (i, '정한 요일에만 칸 (월수금)', case when n = 0 then 'PASS' else 'FAIL' end, n || '개 어긋남');

  select count(*) into n from public.profiles where id = a and onboarded_at is not null and first_date = '2026-12-21';
  i := i + 1; insert into ob_result values (i, 'profiles: 온보딩 완료 · 첫 배치일 기록', case when n = 1 then 'PASS' else 'FAIL' end, null);

  -- 같은 체크리스트로 다시 만들어도 칸이 겹치지 않는다
  select id into cid from public.checklists where name = '쉐도잉 20분';
  n := public.gen_auto_blocks(cid, '2026-12-01');
  i := i + 1; insert into ob_result values (i, '자동 칸 다시 만들기 → 겹침 0', case when n = 0 then 'PASS' else 'FAIL' end, n || '개 추가');

  -- 중간에 실패하면 전부 취소된다 (요일 없는 체크리스트)
  begin
    perform public.complete_onboarding(jsonb_set(payload, '{checklists,1,days}', '[]'));
    ok := true;
  exception when others then ok := false;
  end;
  select count(*) into n from public.goals;
  i := i + 1; insert into ob_result values (i, '잘못된 입력 → 막힘 · 아무것도 저장 안 됨', case when not ok and n = 1 then 'PASS' else 'FAIL' end, '목표 ' || n || '개');

  -- 목표 기간 3년 넘음 → 막힘
  begin
    perform public.complete_onboarding(jsonb_set(payload, '{period,end}', '"2030-12-31"'));
    ok := true;
  exception when others then ok := false;
  end;
  i := i + 1; insert into ob_result values (i, '목표 기간 3년 넘음 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  -- ── B 는 A 의 체크리스트로 칸을 만들 수 없다 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  n := public.gen_auto_blocks(cid, '2026-12-01');
  i := i + 1; insert into ob_result values (i, 'B: A 의 체크리스트로 칸 만들기 → 0개', case when n = 0 then 'PASS' else 'FAIL' end, n || '개');

  -- ── 로그인 안 한 사람은 부를 수 없다 ──
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform public.complete_onboarding(payload);
    ok := true;
  exception when others then ok := false;
  end;
  i := i + 1; insert into ob_result values (i, '로그인 안 함: 온보딩 저장 → 막힘', case when not ok then 'PASS' else 'FAIL' end, null);

  reset role;
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from ob_result order by no;
