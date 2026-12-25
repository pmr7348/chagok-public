import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { requireUser, resetJwksCache } from "../src/auth.ts";
import { HttpError } from "../src/http.ts";
import { NOW, SUPABASE_URL, USER_ID, fakeSupabase, baseProfile, goodClaims, makeKeys, signToken } from "./helpers.ts";

const req = (token?: string) => new Request("https://x/api/me", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
const code = async (p: Promise<unknown>) => {
  try {
    await p;
    return "ok";
  } catch (e) {
    assert.ok(e instanceof HttpError, String(e));
    return `${e.status} ${e.code}`;
  }
};

beforeEach(() => resetJwksCache());

test("올바른 토큰 → 사용자 id", async () => {
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, baseProfile());
  const token = await signToken(pair.privateKey, goodClaims());
  const user = await requireUser(req(token), SUPABASE_URL, sb.fetcher, NOW);
  assert.equal(user.id, USER_ID);
  assert.equal(user.token, token);
});

test("토큰 없음 → 401 no-session", async () => {
  const { jwk } = await makeKeys();
  assert.equal(await code(requireUser(req(), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 no-session");
});

test("만료 → 401 session-expired (화면의 「세션 만료」 안내로)", async () => {
  const { pair, jwk } = await makeKeys();
  const token = await signToken(pair.privateKey, goodClaims({ exp: Math.floor(NOW / 1000) - 1 }));
  assert.equal(await code(requireUser(req(token), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 session-expired");
});

test("다른 키로 서명(위조) → 401", async () => {
  const { jwk } = await makeKeys();
  const other = await makeKeys();
  const token = await signToken(other.pair.privateKey, goodClaims());
  assert.equal(await code(requireUser(req(token), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 bad-token");
});

test("내용을 고친 토큰(남의 id 로 바꿔치기) → 401", async () => {
  const { pair, jwk } = await makeKeys();
  const token = await signToken(pair.privateKey, goodClaims());
  const [h, , s] = token.split(".");
  const forged = btoa(JSON.stringify(goodClaims({ sub: "22222222-2222-4222-8222-222222222222" }))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal(await code(requireUser(req(`${h}.${forged}.${s}`), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 bad-token");
});

test("다른 프로젝트에서 발급(iss 다름) → 401", async () => {
  const { pair, jwk } = await makeKeys();
  const token = await signToken(pair.privateKey, goodClaims({ iss: "https://evil.supabase.co/auth/v1" }));
  assert.equal(await code(requireUser(req(token), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 bad-token");
});

test("로그인 안 한 공개 토큰(role anon) → 401", async () => {
  const { pair, jwk } = await makeKeys();
  const token = await signToken(pair.privateKey, goodClaims({ role: "anon", aud: "anon" }));
  assert.equal(await code(requireUser(req(token), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 bad-token");
});

test("서명 방식 바꿔치기(alg none · HS256) → 401", async () => {
  const { pair, jwk } = await makeKeys();
  const token = await signToken(pair.privateKey, goodClaims(), { alg: "HS256", kid: "test-kid-1" });
  assert.equal(await code(requireUser(req(token), SUPABASE_URL, fakeSupabase(jwk, baseProfile()).fetcher, NOW)), "401 bad-token");
});

test("공개키는 기억해 두고 다시 받지 않는다", async () => {
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, baseProfile());
  const token = await signToken(pair.privateKey, goodClaims());
  await requireUser(req(token), SUPABASE_URL, sb.fetcher, NOW);
  await requireUser(req(token), SUPABASE_URL, sb.fetcher, NOW);
  assert.equal(sb.jwksHits(), 1);
});
