import { test } from "node:test";
import assert from "node:assert/strict";
import { KAKAO_SCOPE, kakaoCallback, kakaoStart, nicknameOf, safeNext } from "../src/kakao.ts";

const env = {
  SUPABASE_URL: "https://test-project.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  KAKAO_REST_KEY: "kakao-rest-key",
  KAKAO_CLIENT_SECRET: "kakao-secret",
};
const ORIGIN = "https://chagok.test";
const sha256Hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const fakeIdToken = (claims: Record<string, unknown>) =>
  `e30.${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(claims)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}.sig`;

/** start 를 불러 카카오로 가는 주소 · 쿠키를 얻는다 */
async function start(next = "/start") {
  const res = await kakaoStart(new Request(`${ORIGIN}/api/auth/kakao/start?next=${encodeURIComponent(next)}`), env);
  const loc = new URL(res.headers.get("Location")!);
  const setCookie = res.headers.get("Set-Cookie")!;
  const cookie = setCookie.split(";")[0];
  const saved = JSON.parse(atob(decodeURIComponent(cookie.split("=").slice(1).join("="))));
  return { res, loc, setCookie, cookie, saved };
}

function fakeUpstream(opts: { kakao?: Response; supabase?: Response } = {}) {
  const calls: { url: string; body: string; headers: Record<string, string> }[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ url, body: String(init.body ?? ""), headers: (init.headers ?? {}) as Record<string, string> });
    if (url === "https://kauth.kakao.com/oauth/token") return opts.kakao ?? Response.json({ id_token: fakeIdToken({ nickname: "각성" }), access_token: "kat" });
    if (url.includes("/auth/v1/token")) return opts.supabase ?? Response.json({ access_token: "sb-access", refresh_token: "sb-refresh", expires_in: 3600, expires_at: 1767000000, token_type: "bearer" });
    if (url.includes("/rest/v1/profiles")) return new Response(null, { status: 204 });
    return new Response("?", { status: 404 });
  }) as typeof fetch;
  return { fetcher, calls };
}

test("start: 카카오 로그인 주소 — 닉네임만 + openid · 돌아올 주소 · state · 해시한 nonce", async () => {
  const { res, loc, setCookie, saved } = await start();
  assert.equal(res.status, 302);
  assert.equal(loc.origin + loc.pathname, "https://kauth.kakao.com/oauth/authorize");
  assert.equal(loc.searchParams.get("client_id"), "kakao-rest-key");
  assert.equal(loc.searchParams.get("scope"), "openid profile_nickname");
  assert.equal(KAKAO_SCOPE.includes("account_email"), false);
  assert.equal(loc.searchParams.get("redirect_uri"), `${ORIGIN}/api/auth/kakao/callback`);
  assert.equal(loc.searchParams.get("state"), saved.state);
  assert.equal(loc.searchParams.get("nonce"), await sha256Hex(saved.nonce));
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  assert.match(setCookie, /Secure/);
  assert.match(setCookie, /Path=\/api\/auth\/kakao/);
});

test("callback: 성공 — 카카오 토큰 → Supabase ID 토큰 로그인 → 화면으로 세션(# 뒤)", async () => {
  const { saved, cookie } = await start("/start");
  const up = fakeUpstream();
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=${saved.state}`, { headers: { Cookie: cookie } }), env, up.fetcher);
  assert.equal(res.status, 302);
  const loc = new URL(res.headers.get("Location")!);
  assert.equal(loc.pathname, "/start");
  assert.equal(loc.search, "", "세션은 ? 가 아니라 # 뒤에만");
  const h = new URLSearchParams(loc.hash.slice(1));
  assert.equal(h.get("access_token"), "sb-access");
  assert.equal(h.get("refresh_token"), "sb-refresh");
  // 쿠키는 지운다
  assert.match(res.headers.get("Set-Cookie")!, /Max-Age=0/);

  const kakaoCall = new URLSearchParams(up.calls[0].body);
  assert.equal(kakaoCall.get("client_secret"), "kakao-secret");
  assert.equal(kakaoCall.get("code"), "abc");
  assert.equal(kakaoCall.get("redirect_uri"), `${ORIGIN}/api/auth/kakao/callback`);

  const sb = JSON.parse(up.calls[1].body);
  assert.equal(sb.provider, "kakao");
  assert.equal(sb.nonce, saved.nonce, "Supabase 에는 해시 전 원래 nonce");
  assert.equal(up.calls[1].headers.apikey, "sb_publishable_test");

  // 닉네임은 사용자 토큰으로, 비어 있을 때만 채운다
  assert.ok(up.calls[2].url.endsWith("/rest/v1/profiles?nickname=eq."));
  assert.equal(up.calls[2].headers.Authorization, "Bearer sb-access");
  assert.deepEqual(JSON.parse(up.calls[2].body), { nickname: "각성" });
});

test("callback: state 가 다르면(다른 사람이 만든 링크) → 로그인 오류 화면 · 카카오를 부르지 않음", async () => {
  const { cookie } = await start();
  const up = fakeUpstream();
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=forged`, { headers: { Cookie: cookie } }), env, up.fetcher);
  assert.equal(res.headers.get("Location"), `${ORIGIN}/start?login=error&reason=state-mismatch`);
  assert.equal(up.calls.length, 0);
});

test("callback: 쿠키 없음 → 로그인 오류", async () => {
  const up = fakeUpstream();
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=x`), env, up.fetcher);
  assert.match(res.headers.get("Location")!, /login=error&reason=state-mismatch/);
});

test("callback: 사용자가 카카오 동의를 취소 → 로그인 오류(cancelled)", async () => {
  const { saved, cookie } = await start();
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?error=access_denied&state=${saved.state}`, { headers: { Cookie: cookie } }), env, fakeUpstream().fetcher);
  assert.match(res.headers.get("Location")!, /reason=cancelled/);
});

test("callback: 카카오가 ID 토큰을 안 주면(OpenID Connect 꺼짐) → no-id-token", async () => {
  const { saved, cookie } = await start();
  const up = fakeUpstream({ kakao: Response.json({ access_token: "kat" }) });
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=${saved.state}`, { headers: { Cookie: cookie } }), env, up.fetcher);
  assert.match(res.headers.get("Location")!, /reason=no-id-token/);
});

test("callback: Supabase 가 거절하면 → supabase 오류 · 세션 없음", async () => {
  const { saved, cookie } = await start();
  const up = fakeUpstream({ supabase: Response.json({ error_code: "email_address_invalid" }, { status: 400 }) });
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=${saved.state}`, { headers: { Cookie: cookie } }), env, up.fetcher);
  const loc = res.headers.get("Location")!;
  assert.match(loc, /reason=supabase/);
  assert.doesNotMatch(loc, /access_token/);
});

test("callback: 클라이언트 시크릿이 없으면 카카오를 부르지 않는다", async () => {
  const { saved, cookie } = await start();
  const up = fakeUpstream();
  const res = await kakaoCallback(new Request(`${ORIGIN}/api/auth/kakao/callback?code=abc&state=${saved.state}`, { headers: { Cookie: cookie } }), { ...env, KAKAO_CLIENT_SECRET: undefined }, up.fetcher);
  assert.match(res.headers.get("Location")!, /reason=kakao-not-configured/);
  assert.equal(up.calls.length, 0);
});

test("돌아갈 경로: 같은 사이트 경로만 (다른 사이트로 빼돌리기 막기)", () => {
  assert.equal(safeNext("/start"), "/start");
  assert.equal(safeNext("/api/auth/debug"), "/api/auth/debug");
  assert.equal(safeNext("//evil.com"), "/start");
  assert.equal(safeNext("https://evil.com"), "/start");
  assert.equal(safeNext("/\\evil.com"), "/start");
  assert.equal(safeNext(null), "/start");
});

test("닉네임 읽기: 한글 · 없으면 null", () => {
  assert.equal(nicknameOf(fakeIdToken({ nickname: "각성" })), "각성");
  assert.equal(nicknameOf(fakeIdToken({ sub: "1" })), null);
  assert.equal(nicknameOf("garbage"), null);
});
