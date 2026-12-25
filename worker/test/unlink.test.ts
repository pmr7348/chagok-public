// 카카오 연결 끊기 알림 — 진짜 카카오(앱 어드민 키 · 앱 id)일 때만 비밀 키로 kakao_unlinked 를 부른다
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { SUPABASE_URL } from "./helpers.ts";

const ADMIN = "admin-key-test";
const SECRET = "sb_secret_test";
const full = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "rest", KAKAO_ADMIN_KEY: ADMIN, SUPABASE_SECRET_KEY: SECRET, KAKAO_APP_ID: "1000000" };

type Hit = { url: string; headers: Record<string, string>; body: string };
async function send(opts: { method?: string; auth?: string | null; params?: string; env?: Record<string, unknown>; rpcStatus?: number }) {
  const hits: Hit[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    hits.push({ url: String(input), headers: (init.headers ?? {}) as Record<string, string>, body: String(init.body ?? "") });
    return new Response(JSON.stringify({ deleted: 1 }), { status: opts.rpcStatus ?? 200 });
  }) as typeof fetch;
  const method = opts.method ?? "POST";
  const params = opts.params ?? "app_id=1000000&user_id=4567890123&referrer_type=UNLINK_FROM_APPS";
  const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
  if (opts.auth !== null) headers.Authorization = opts.auth ?? `KakaoAK ${ADMIN}`;
  const req = new Request(`https://chagok.test/api/kakao/unlinked${method === "GET" ? `?${params}` : ""}`, { method, headers, body: method === "GET" ? undefined : params });
  let res: Response;
  try {
    res = await handleApi(req, { ...full, ...(opts.env ?? {}) } as never, { fetcher, samples: { samples: [], similar: null } });
  } catch (e) {
    res = errorResponse(e);
  }
  return { status: res.status, hits };
}

test("POST — 어드민 키가 맞으면 비밀 키로 kakao_unlinked(회원 번호) · 200", async () => {
  const { status, hits } = await send({});
  assert.equal(status, 200);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].url, `${SUPABASE_URL}/rest/v1/rpc/kakao_unlinked`);
  assert.equal(hits[0].headers.apikey, SECRET);
  assert.equal(hits[0].headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(hits[0].body), { p_kakao_id: "4567890123" });
});

test("GET 으로 와도 같은 처리", async () => {
  const { status, hits } = await send({ method: "GET" });
  assert.equal(status, 200);
  assert.equal(hits.length, 1);
});

test("어드민 키가 없거나 틀리면 401 · 아무것도 안 지움", async () => {
  for (const auth of [null, "KakaoAK wrong", `KakaoAK ${ADMIN}x`, `Bearer ${ADMIN}`, ""]) {
    const { status, hits } = await send({ auth });
    assert.equal(status, 401, String(auth));
    assert.equal(hits.length, 0);
  }
});

test("다른 앱 id · 이상한 회원 번호 → 400 · 아무것도 안 지움", async () => {
  for (const params of ["app_id=999&user_id=4567890123", "app_id=1000000&user_id=12;drop", "app_id=1000000", "app_id=1000000&user_id=" + "1".repeat(21)]) {
    const { status, hits } = await send({ params });
    assert.equal(status, 400, params);
    assert.equal(hits.length, 0);
  }
});

test("Worker 에 어드민 키 · 비밀 키가 없으면 503 · 아무것도 안 지움", async () => {
  for (const env of [{ KAKAO_ADMIN_KEY: undefined }, { SUPABASE_SECRET_KEY: undefined }]) {
    const { status, hits } = await send({ env, auth: "KakaoAK undefined" });
    assert.equal(status, 503);
    assert.equal(hits.length, 0);
  }
});

test("데이터베이스 실패 → 502 (카카오가 다시 보낸다)", async () => {
  const { status } = await send({ rpcStatus: 500 });
  assert.equal(status, 502);
});

test("로그인 토큰 없이도 열린다(카카오 서버가 부름) · 다른 경로는 그대로 로그인 필요", async () => {
  const res = await handleApi(new Request("https://chagok.test/api/past-goals"), full as never, { fetcher: fetch, samples: { samples: [], similar: null } }).catch(errorResponse);
  assert.equal(res.status, 401);
});
