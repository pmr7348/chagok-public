-- 차곡 — 카카오 연결 끊기 알림 함수 테스트 (kakao_unlinked)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run (경고가 뜨면 「RLS 없이 실행」). result 가 모두 PASS 여야 한다.
-- 테스트용 사용자 A(카카오 990000000001) · B(카카오 990000000002) 를 잠깐 만들고, 끝나면 지운다.

drop table if exists pg_temp.ku_result;
create temp table ku_result (no int, test text, result text, detail text);
grant all on ku_result to authenticated, anon, service_role;

do $$
declare
  a uuid := '00000000-0000-4000-a000-0000000000a8';
  b uuid := '00000000-0000-4000-a000-0000000000b8';
  r jsonb;
  ok boolean;
  err text;
  i int := 0;
begin
  delete from auth.users where id in (a, b);
  insert into auth.users (id, aud, role, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', '{"nickname":"A"}'), (b, 'authenticated', 'authenticated', '{"nickname":"B"}');
  insert into auth.identities (provider_id, user_id, identity_data, provider)
  values ('990000000001', a, '{"sub":"990000000001"}', 'kakao'), ('990000000002', b, '{"sub":"990000000002"}', 'kakao');
  -- A 에게 목표 하나 (함께 지워지는지 보려고)
  insert into public.goals (user_id, name, color_n, category, start_date, end_date) values (a, '확인용', 1, 'life', '2026-12-21', '2027-01-31');

  -- 로그인한 사용자(A 자신 포함)는 부를 수 없다
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  begin perform public.kakao_unlinked('990000000002'); ok := true; exception when others then ok := false; err := sqlstate; end;
  reset role;
  i := i + 1; insert into ku_result values (i, '로그인한 사용자: 부르기 막힘 (B 그대로)',
    case when not ok and err = '42501' and exists (select 1 from auth.users where id = b) then 'PASS' else 'FAIL' end, err);

  -- 공개 키(anon)도 막힌다
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin perform public.kakao_unlinked('990000000002'); ok := true; exception when others then ok := false; err := sqlstate; end;
  reset role;
  i := i + 1; insert into ku_result values (i, '로그인 안 함: 부르기 막힘', case when not ok and err = '42501' then 'PASS' else 'FAIL' end, err);

  -- Worker(service_role)로 부른다
  perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
  set local role service_role;
  begin perform public.kakao_unlinked('12; drop'); ok := true; exception when others then ok := false; err := sqlstate; end;
  i := i + 1; insert into ku_result values (i, '숫자가 아닌 회원 번호 → 막힘', case when not ok and err = '22023' then 'PASS' else 'FAIL' end, err);
  r := public.kakao_unlinked('990000000009');
  i := i + 1; insert into ku_result values (i, '모르는 회원 번호 → 지운 것 0', case when r ->> 'deleted' = '0' then 'PASS' else 'FAIL' end, r::text);
  r := public.kakao_unlinked('990000000001');
  reset role;
  i := i + 1; insert into ku_result values (i, 'A 연결 끊김 → A 계정 · 프로필 · 목표 사라짐 · B 그대로',
    case when r ->> 'deleted' = '1' and not exists (select 1 from auth.users where id = a) and not exists (select 1 from public.profiles where id = a)
          and not exists (select 1 from public.goals where user_id = a) and exists (select 1 from auth.users where id = b) then 'PASS' else 'FAIL' end, r::text);
  set local role service_role;
  r := public.kakao_unlinked('990000000001');
  reset role;
  i := i + 1; insert into ku_result values (i, '같은 알림 두 번 → 두 번째는 0 (오류 없음)', case when r ->> 'deleted' = '0' then 'PASS' else 'FAIL' end, r::text);

  delete from auth.users where id in (a, b);
end $$;

select no, test, result, detail from ku_result order by no;
