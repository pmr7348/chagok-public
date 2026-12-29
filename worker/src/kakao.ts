// 카카오 로그인 — Worker 가 직접 카카오와 주고받는다 (backend/PLAN.md 6절 · 2026-12-22 결정)
// 이유: Supabase 기본 카카오 로그인은 이메일 · 프로필 사진까지 요청해 「닉네임만」 설정과 부딪힌다(KOE205).
// 흐름: start → 카카오 로그인(openid + profile_nickname) → callback → 카카오 ID 토큰 → Supabase ID 토큰 로그인 → 화면으로 세션 전달
import { HttpError } from "./http.ts";

export type KakaoEnv = {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  /** 카카오 REST API 키 (공개돼도 되는 값 — 로그인 주소에 그대로 실린다) */
  KAKAO_REST_KEY: string;
  /** 카카오 클라이언트 시크릿 — 비밀. 로컬은 worker/.dev.vars, 운영은 `npx wrangler secret put KAKAO_CLIENT_SECRET` */
  KAKAO_CLIENT_SECRET?: string;
};

const COOKIE = "chagok_kakao";
const COOKIE_PATH = "/api/auth/kakao";
/** 카카오에 요청하는 정보 — 닉네임만 (+ ID 토큰을 받기 위한 openid) */
export const KAKAO_SCOPE = "openid profile_nickname";

const callbackUrl = (url: URL) => `${url.origin}/api/auth/kakao/callback`;

const randomId = () => {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const sha256Hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");

/** 돌아갈 화면 — 같은 사이트 안의 경로만 (다른 사이트로 빼돌리기 방지) */
export const safeNext = (next: string | null): string => (next && /^\/(?!\/)[\w\-./?=&%]*$/.test(next) ? next : "/start");

const readCookie = (req: Request): { state: string; nonce: string; next: string } | null => {
  const raw = (req.headers.get("Cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const v = JSON.parse(atob(decodeURIComponent(raw.slice(COOKIE.length + 1))));
    return typeof v?.state === "string" && typeof v?.nonce === "string" ? { state: v.state, nonce: v.nonce, next: safeNext(v.next) } : null;
  } catch {
    return null;
  }
};
const cookieHeader = (value: string, maxAge: number, url: URL) =>
  `${COOKIE}=${value}; Path=${COOKIE_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}`;

const redirect = (to: string, cookie?: string) => {
  const headers = new Headers({ Location: to, "Cache-Control": "no-store" });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
};

/** 로그인 실패 → 시작 화면의 로그인 오류 상태로 (화면에 이미 있는 상태: start login-error) */
const failTo = (url: URL, reason: string) => redirect(`${url.origin}/start?login=error&reason=${encodeURIComponent(reason)}`, cookieHeader("", 0, url));

/** GET /api/auth/kakao/start?next=/start — 카카오 로그인 화면으로 보낸다 */
export async function kakaoStart(req: Request, env: KakaoEnv): Promise<Response> {
  const url = new URL(req.url);
  if (!env.KAKAO_REST_KEY) throw new HttpError(503, "kakao-not-configured");
  const state = randomId();
  const nonce = randomId();
  const next = safeNext(url.searchParams.get("next"));
  const q = new URLSearchParams({
    client_id: env.KAKAO_REST_KEY,
    redirect_uri: callbackUrl(url),
    response_type: "code",
    scope: KAKAO_SCOPE,
    state,
    // 카카오 ID 토큰에는 해시한 값이 실리고, Supabase 에는 원래 값을 보내 맞춰 본다 (토큰 재사용 방지)
    nonce: await sha256Hex(nonce),
  });
  const cookie = cookieHeader(encodeURIComponent(btoa(JSON.stringify({ state, nonce, next }))), 600, url);
  return redirect(`https://kauth.kakao.com/oauth/authorize?${q}`, cookie);
}

type KakaoToken = { id_token?: string; access_token?: string; error?: string; error_code?: string };
type SupabaseSession = { access_token: string; refresh_token: string; expires_in: number; expires_at?: number; token_type?: string };

/** GET /api/auth/kakao/callback?code=…&state=… — 카카오에서 돌아온 뒤 Supabase 로그인까지 마치고 화면으로 */
export async function kakaoCallback(req: Request, env: KakaoEnv, fetcher: typeof fetch = fetch): Promise<Response> {
  const url = new URL(req.url);
  const saved = readCookie(req);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  // 사용자가 동의 화면에서 취소 · 카카오 오류
  if (url.searchParams.get("error")) return failTo(url, url.searchParams.get("error") === "access_denied" ? "cancelled" : "kakao-error");
  if (!saved || !state || state !== saved.state) return failTo(url, "state-mismatch");
  if (!code) return failTo(url, "no-code");
  if (!env.KAKAO_CLIENT_SECRET) return failTo(url, "kakao-not-configured");

  // ① 카카오: 인가 코드 → ID 토큰
  const tokenRes = await fetcher("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: env.KAKAO_REST_KEY,
      redirect_uri: callbackUrl(url),
      code,
      client_secret: env.KAKAO_CLIENT_SECRET,
    }),
  });
  const kakao = (await tokenRes.json().catch(() => ({}))) as KakaoToken;
  if (!tokenRes.ok || !kakao.id_token) {
    console.error("kakao token", tokenRes.status, kakao.error_code ?? kakao.error);
    return failTo(url, kakao.id_token ? "kakao-token" : "no-id-token");
  }

  // ② Supabase: 카카오 ID 토큰 → 차곡 세션 (처음이면 계정이 만들어지고 profiles 트리거가 돈다)
  const sbRes = await fetcher(`${env.SUPABASE_URL}/auth/v1/token?grant_type=id_token`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "kakao", id_token: kakao.id_token, nonce: saved.nonce }),
  });
  const session = (await sbRes.json().catch(() => ({}))) as SupabaseSession & { error_code?: string; msg?: string; code?: string };
  if (!sbRes.ok || !session.access_token || !session.refresh_token) {
    console.error("supabase id_token", sbRes.status, session.error_code ?? session.code, session.msg);
    return failTo(url, "supabase");
  }

  // ③ 닉네임 — ID 토큰의 nickname 을 profiles 에 (가입 트리거가 못 채웠을 때만)
  const nickname = nicknameOf(kakao.id_token);
  if (nickname) {
    await fetcher(`${env.SUPABASE_URL}/rest/v1/profiles?nickname=eq.`, {
      method: "PATCH",
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ nickname }),
    }).catch(() => undefined);
  }

  // ④ 화면으로 — 세션은 주소의 # 뒤(서버로 전송되지 않는 부분)에 실어 보낸다. 화면이 읽고 바로 지운다
  const frag = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_in: String(session.expires_in),
    expires_at: String(session.expires_at ?? Math.floor(Date.now() / 1000) + session.expires_in),
    token_type: session.token_type ?? "bearer",
    type: "kakao",
  });
  return redirect(`${url.origin}${saved.next}#${frag}`, cookieHeader("", 0, url));
}

/** ID 토큰 안의 닉네임 (서명 검증은 Supabase 가 이미 했다 — 여기서는 표시 이름만 읽는다) */
export function nicknameOf(idToken: string): string | null {
  try {
    const p = idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(p + "===".slice((p.length + 3) % 4));
    const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    const n = typeof claims.nickname === "string" ? claims.nickname.trim() : "";
    return n ? n.slice(0, 40) : null;
  } catch {
    return null;
  }
}
