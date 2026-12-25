-- 차곡 — 카카오 연결 끊기 알림(웹훅)으로 계정 지우기
-- 사용자가 카카오 쪽(카카오톡 설정 · 카카오계정 탈퇴 등)에서 차곡 연결을 끊으면, 카카오가 Worker 로 알린다.
-- Worker 는 알림이 진짜 카카오에서 왔는지(앱 어드민 키) 확인한 뒤 이 함수를 부른다.
-- 이 함수는 로그인한 사용자가 아니라 Worker 의 비밀 키(service_role)로만 부를 수 있다. 화면 · 공개 키로는 막힌다.
-- 지우는 방법은 탈퇴와 같다: auth.users 한 줄을 지우면 프로필 · 목표 · 칸 · 기록이 함께 사라진다.

create or replace function public.kakao_unlinked(p_kakao_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  if p_kakao_id is null or p_kakao_id !~ '^[0-9]{1,20}$' then
    raise exception 'bad kakao id' using errcode = '22023';
  end if;
  delete from auth.users u
   where u.id in (select i.user_id from auth.identities i where i.provider = 'kakao' and i.provider_id = p_kakao_id);
  get diagnostics n = row_count;
  return jsonb_build_object('deleted', n);
end;
$$;

revoke all on function public.kakao_unlinked(text) from public, anon, authenticated;
grant execute on function public.kakao_unlinked(text) to service_role;
