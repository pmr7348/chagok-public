-- 차곡 — 접근 권한(RLS) 테스트
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run. 맨 아래 표의 result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A · B 를 잠깐 만들고, 끝나면 지운다 (실제 데이터는 건드리지 않는다).

drop table if exists pg_temp.rls_result;
create temp table rls_result (no int, test text, result text, detail text);
grant all on rls_result to authenticated, anon;

do $$
declare
  a uuid := '00000000-0000-4000-a000-00000000000a';
  b uuid := '00000000-0000-4000-a000-00000000000b';
  g uuid; s uuid; c uuid; k uuid;
  n int;
  i int := 0;
  procedure_ok boolean;
begin
  -- 이전 실행이 남긴 테스트 사용자 정리
  delete from auth.users where id in (a, b);

  -- 0. 가입하면 profiles 가 자동으로 생기고 닉네임이 들어간다
  insert into auth.users (id, aud, role, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', '{"nickname":"테스트A"}'),
         (b, 'authenticated', 'authenticated', '{"name":"테스트B"}');
  select count(*) into n from public.profiles where (id = a and nickname = '테스트A') or (id = b and nickname = '테스트B');
  i := i + 1; insert into rls_result values (i, '가입 → profiles 자동 생성 · 닉네임', case when n = 2 then 'PASS' else 'FAIL' end, n || '/2');

  -- ── 사용자 A 로 로그인 ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;

  insert into public.goals (name, color_n, category, start_date, end_date)
    values ('A 의 목표', 1, 'study', '2026-12-01', '2027-02-28') returning id into g;
  insert into public.sub_goals (goal_id, name, start_date, end_date)
    values (g, 'A 의 세부목표', '2026-12-01', '2027-02-28') returning id into s;
  insert into public.checklists (sub_goal_id, name, repeat, days, count, active_from)
    values (s, 'A 의 체크리스트', 'days', array['mon','wed'], 2, '2026-12-01') returning id into c;
  insert into public.blocks (checklist_id, date, source, auto_date)
    values (c, '2026-12-21', 'auto', '2026-12-21') returning id into k;
  insert into public.tray_entries (week_start, checklist_id, reason, qty) values ('2026-12-21', c, 'returned', 1);
  insert into public.week_confirms (week_start) values ('2026-12-21');
  insert into public.events (name) values ('login');
  select count(*) into n from public.goals;
  i := i + 1; insert into rls_result values (i, 'A: 내 목표 · 하위 항목 만들기 · 읽기', case when n = 1 then 'PASS' else 'FAIL' end, '목표 ' || n || '개');

  -- user_id 를 안 넣어도 로그인한 사람으로 채워진다
  select count(*) into n from public.goals where user_id = a;
  i := i + 1; insert into rls_result values (i, 'A: user_id 자동 = 로그인한 사람', case when n = 1 then 'PASS' else 'FAIL' end, null);

  -- ── 사용자 B 로 바꿔 로그인 ──
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;

  select (select count(*) from public.goals) + (select count(*) from public.sub_goals) + (select count(*) from public.checklists)
       + (select count(*) from public.blocks) + (select count(*) from public.tray_entries) + (select count(*) from public.week_confirms)
    into n;
  i := i + 1; insert into rls_result values (i, 'B: A 의 데이터 6개 표 읽기 → 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄 보임');

  select count(*) into n from public.profiles;
  i := i + 1; insert into rls_result values (i, 'B: profiles 는 내 줄 1개만', case when n = 1 then 'PASS' else 'FAIL' end, n || '줄');

  update public.goals set name = '빼앗음' where id = g;
  get diagnostics n = row_count;
  i := i + 1; insert into rls_result values (i, 'B: A 의 목표 고치기 → 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄');

  update public.blocks set done_at = now() where id = k;
  get diagnostics n = row_count;
  i := i + 1; insert into rls_result values (i, 'B: A 의 칸 체크하기 → 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄');

  delete from public.goals where id = g;
  get diagnostics n = row_count;
  i := i + 1; insert into rls_result values (i, 'B: A 의 목표 지우기 → 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄');

  update public.profiles set nickname = '빼앗음' where id = a;
  get diagnostics n = row_count;
  i := i + 1; insert into rls_result values (i, 'B: A 의 닉네임 고치기 → 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄');

  -- A 의 이름으로 목표 만들기 → 막혀야 한다
  begin
    insert into public.goals (user_id, name, color_n, category, start_date, end_date)
      values (a, '끼워넣기', 1, 'study', '2026-12-01', '2027-02-28');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: A 의 이름으로 목표 만들기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- A 의 목표 밑에 내 세부목표 붙이기 → 막혀야 한다 (복합 외래키)
  begin
    insert into public.sub_goals (goal_id, name, start_date, end_date) values (g, '끼워넣기', '2026-12-01', '2027-02-28');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: A 의 목표 밑에 세부목표 붙이기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- A 의 체크리스트로 내 칸 만들기 → 막혀야 한다
  begin
    insert into public.blocks (checklist_id, date, source) values (c, '2026-12-22', 'count');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: A 의 체크리스트로 칸 만들기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- events 는 남기기만, 읽기는 막힘
  begin
    insert into public.events (name) values ('login');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: 내 행동 기록 남기기 → 됨', case when procedure_ok then 'PASS' else 'FAIL' end, null);
  begin
    perform count(*) from public.events;
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: 행동 기록 읽기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- profiles 를 직접 만들기 → 막혀야 한다 (가입 트리거만 만든다)
  begin
    insert into public.profiles (id, nickname) values (gen_random_uuid(), '가짜');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: profiles 직접 만들기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- 공지는 누구나 읽지만 쓰기는 막힘
  begin
    insert into public.notices (kind, starts_at, ends_at) values ('notice', now(), now() + interval '1 hour');
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, 'B: 공지 쓰기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);

  -- ── 로그인 안 한 사람 ──
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform count(*) from public.goals;
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, '로그인 안 함: 목표 읽기 → 막힘', case when not procedure_ok then 'PASS' else 'FAIL' end, null);
  begin
    perform count(*) from public.notices;
    procedure_ok := true;
  exception when others then procedure_ok := false;
  end;
  i := i + 1; insert into rls_result values (i, '로그인 안 함: 공지 읽기 → 됨', case when procedure_ok then 'PASS' else 'FAIL' end, null);

  -- ── 탈퇴: 사용자를 지우면 데이터가 모두 지워진다 ──
  reset role;
  delete from auth.users where id = a;
  select (select count(*) from public.goals where user_id = a) + (select count(*) from public.sub_goals where user_id = a)
       + (select count(*) from public.checklists where user_id = a) + (select count(*) from public.blocks where user_id = a)
       + (select count(*) from public.tray_entries where user_id = a) + (select count(*) from public.week_confirms where user_id = a)
       + (select count(*) from public.events where user_id = a) + (select count(*) from public.profiles where id = a)
    into n;
  i := i + 1; insert into rls_result values (i, '탈퇴: A 를 지우면 A 의 데이터 0줄', case when n = 0 then 'PASS' else 'FAIL' end, n || '줄 남음');

  -- 정리
  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from rls_result order by no;
