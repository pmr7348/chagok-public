// 카카오 연결 끊기 알림(웹훅) — 사용자가 카카오 쪽에서 차곡 연결을 끊으면 카카오가 이 주소를 부른다
// 카카오 콘솔 → 앱 → 카카오 로그인 → 고급 → 「연결 끊기 알림」 콜백 URL: https://{도메인}/api/kakao/unlinked
// 진짜 카카오인지: 요청 머리 Authorization 이 「KakaoAK {앱 어드민 키}」 와 같아야 한다. 앱 id 가 정해져 있으면 그것도 맞아야 한다.
// 확인되면 Worker 비밀 키(SUPABASE_SECRET_KEY · service_role)로 kakao_unlinked 를 불러 그 카카오 회원의 계정을 지운다.
import type { Env } from "./db.ts";
import { json } from "./http.ts";

/** 길이까지 같은 시간에 비교 — 키 추측을 어렵게 한다 */
function sameText(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** GET 은 주소 뒤 값, POST 는 form 본문 — 카카오 콘솔에서 어느 쪽을 골라도 받는다 */
async function paramsOf(req: Request): Promise<URLSearchParams> {
  if (req.method === "GET") return new URL(req.url).searchParams;
  const text = await req.text().catch(() => "");
  return new URLSearchParams(text.length <= 2000 ? text : "");
}

export async function kakaoUnlinked(req: Request, env: Env, fetcher: typeof fetch): Promise<Response> {
  // 설정이 덜 됐으면 아무것도 지우지 않는다 (카카오는 실패 응답을 다시 보낸다)
  if (!env.KAKAO_ADMIN_KEY || !env.SUPABASE_SECRET_KEY) {
    console.error("kakao-unlinked: not configured");
    return json({ error: "not-configured" }, 503);
  }
  if (!sameText(req.headers.get("Authorization") ?? "", `KakaoAK ${env.KAKAO_ADMIN_KEY}`)) return json({ error: "unauthorized" }, 401);
  const p = await paramsOf(req);
  if (env.KAKAO_APP_ID && p.get("app_id") !== env.KAKAO_APP_ID) return json({ error: "wrong-app" }, 400);
  const kakaoId = p.get("user_id") ?? "";
  if (!/^\d{1,20}$/.test(kakaoId)) return json({ error: "bad-request" }, 400);

  const res = await fetcher(`${env.SUPABASE_URL}/rest/v1/rpc/kakao_unlinked`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_SECRET_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_kakao_id: kakaoId }),
  }).catch(() => null);
  if (!res || !res.ok) {
    console.error("kakao-unlinked: supabase", res?.status);
    return json({ error: "upstream-error" }, 502);
  }
  // 회원 번호는 남기지 않는다 — 지운 수와 이유만
  const out = (await res.json().catch(() => ({}))) as { deleted?: number };
  console.log("kakao-unlinked", { deleted: out.deleted ?? 0, referrer: p.get("referrer_type") ?? "" });
  return json({});
}
