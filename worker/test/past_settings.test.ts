// ⑥ 지난 목표 · 로그아웃 · 탈퇴 · 약관 · 안내
// 계산 · 지우기는 supabase/tests/past_settings_test.sql 이 맡는다. 여기서는 경로 · 입력 확인 · 바깥 서비스 호출 순서를 본다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const G = "22222222-2222-4222-8222-222222222222";
const baseEnv = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };

type Hit = { url: string; method: string; headers: Record<string, string>; body: string };
/** fakeSupabase 앞에 바깥 서비스(Supabase 인증 · 카카오 · 공지 표)를 흉내 내는 층을 하나 더 둔다 */
async function setup(opts: { env?: Record<string, string>; identities?: unknown[]; unlinkStatus?: number; notices?: unknown[]; rpc?: (fn: string, body: any) => Response } = {}) {
  resetJwksCache();
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, baseProfile(), { rpc: opts.rpc ?? (() => Response.json({})) });
  const hits: Hit[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    const method = init.method ?? "GET";
    const rec = { url, method, headers: (init.headers ?? {}) as Record<string, string>, body: String(init.body ?? "") };
    if (url.includes("/auth/v1/user")) return hits.push(rec), Response.json({ id: "u1", identities: opts.identities ?? [{ provider: "kakao", id: "4567890123", identity_data: { sub: "4567890123" } }] });
    if (url.includes("/auth/v1/logout")) return hits.push(rec), new Response(null, { status: 204 });
    if (url.startsWith("https://kapi.kakao.com/")) return hits.push(rec), new Response("{}", { status: opts.unlinkStatus ?? 200 });
    if (url.includes("/rest/v1/notices")) return hits.push(rec), Response.json(opts.notices ?? []);
    return sb.fetcher(input, init);
  }) as typeof fetch;
  const token = await signToken(pair.privateKey, goodClaims());
  const env = { ...baseEnv, ...(opts.env ?? {}) };
  const call = async (method: string, path: string, body?: unknown, auth = true) => {
    const req = new Request(`https://chagok.test${path}`, {
      method,
      headers: { ...(auth ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let res: Response;
    try {
      res = await handleApi(req, env, { fetcher, samples: { samples: [], similar: null }, now: NOW });
    } catch (e) {
      res = errorResponse(e);
    }
    return { status: res.status, body: (await res.json()) as any };
  };
  const rpcCalls = () => sb.calls.filter((x) => x.url.includes("/rpc/")).map((x) => ({ fn: x.url.split("/rpc/")[1], args: x.body as Record<string, unknown> }));
  return { call, rpcCalls, hits, token };
}

beforeEach(() => resetJwksCache());

test("GET /api/past-goals — { items, selected: null } · 오늘로 past_goal_list", async () => {
  const items = [{ id: G, name: "토익", rate: 80 }];
  const { call, rpcCalls } = await setup({ rpc: () => Response.json(items) });
  assert.deepEqual(await call("GET", "/api/past-goals"), { status: 200, body: { items, selected: null } });
  assert.deepEqual(rpcCalls(), [{ fn: "past_goal_list", args: { p_today: "2026-12-22" } }]);
});

test("GET /api/past-goals/:id · DELETE — id 확인 · 지우기는 goal_delete", async () => {
  const { call, rpcCalls } = await setup();
  await call("GET", `/api/past-goals/${G}`);
  await call("DELETE", `/api/past-goals/${G}`);
  assert.deepEqual(rpcCalls(), [
    { fn: "past_goal_detail", args: { p_goal: G, p_today: "2026-12-22" } },
    { fn: "goal_delete", args: { p_goal: G } },
  ]);
  assert.equal((await call("GET", "/api/past-goals/p1")).status, 400);
});

test("POST restart — 이름 앞뒤 빈칸 정리 · 빈 이름 허용(원래 이름) · 기간은 꼭 · 끝날 ≥ 시작일", async () => {
  const { call, rpcCalls } = await setup({ rpc: () => Response.json({ id: "new" }) });
  assert.deepEqual(await call("POST", `/api/past-goals/${G}/restart`, { name: " 토익 2 ", start: "2026-12-22", end: "2027-03-21" }), { status: 200, body: { id: "new" } });
  await call("POST", `/api/past-goals/${G}/restart`, { start: "2026-12-22", end: "2027-03-21" });
  assert.deepEqual(rpcCalls().map((x) => x.args.p), [
    { name: "토익 2", start: "2026-12-22", end: "2027-03-21" },
    { name: "", start: "2026-12-22", end: "2027-03-21" },
  ]);
  for (const bad of [{ name: "x" }, { start: "2026-12-22", end: null }, { start: "2027-03-21", end: "2026-12-22" }, { name: 3, start: "2026-12-22", end: "2027-03-21" }]) {
    assert.equal((await call("POST", `/api/past-goals/${G}/restart`, bad)).status, 400, JSON.stringify(bad));
  }
});

test("GET /api/withdraw/summary — 수 + step default", async () => {
  const sum = { goals: 1, past: 2, subs: 3, checklists: 4, placements: 50, records: 20 };
  const { call } = await setup({ rpc: () => Response.json(sum) });
  assert.deepEqual(await call("GET", "/api/withdraw/summary"), { status: 200, body: { ...sum, step: "default" } });
});

test("POST /api/withdraw — 카카오 회원 번호로 연결 끊기(어드민 키) → 그다음 계정 지우기", async () => {
  const { call, rpcCalls, hits } = await setup({ env: { KAKAO_ADMIN_KEY: "admin-key" } });
  assert.deepEqual(await call("POST", "/api/withdraw"), { status: 200, body: {} });
  const unlink = hits.find((h) => h.url === "https://kapi.kakao.com/v1/user/unlink")!;
  assert.equal(unlink.method, "POST");
  assert.equal(unlink.headers.Authorization, "KakaoAK admin-key");
  assert.equal(unlink.body, "target_id_type=user_id&target_id=4567890123");
  assert.deepEqual(rpcCalls(), [{ fn: "delete_my_account", args: {} }]);
});

test("POST /api/withdraw — 어드민 키가 없으면 연결 끊기 없이 계정만 · 끊기 실패해도 계정은 지움", async () => {
  const a = await setup();
  assert.equal((await a.call("POST", "/api/withdraw")).status, 200);
  assert.equal(a.hits.some((h) => h.url.startsWith("https://kapi.kakao.com/")), false);
  assert.deepEqual(a.rpcCalls(), [{ fn: "delete_my_account", args: {} }]);

  const b = await setup({ env: { KAKAO_ADMIN_KEY: "admin-key" }, unlinkStatus: 400 });
  assert.equal((await b.call("POST", "/api/withdraw")).status, 200);
  assert.deepEqual(b.rpcCalls(), [{ fn: "delete_my_account", args: {} }]);
});

test("POST /api/withdraw — 카카오 연결 정보가 없거나 이상하면 끊기를 건너뜀", async () => {
  const { call, hits, rpcCalls } = await setup({ env: { KAKAO_ADMIN_KEY: "admin-key" }, identities: [{ provider: "kakao", identity_data: { sub: "../admin" } }] });
  assert.equal((await call("POST", "/api/withdraw")).status, 200);
  assert.equal(hits.some((h) => h.url.startsWith("https://kapi.kakao.com/")), false);
  assert.equal(rpcCalls().length, 1);
});

test("POST /api/withdraw — 로그인 없이는 401 · 아무것도 안 지움", async () => {
  const { call, rpcCalls, hits } = await setup({ env: { KAKAO_ADMIN_KEY: "admin-key" } });
  assert.equal((await call("POST", "/api/withdraw", undefined, false)).status, 401);
  assert.equal(rpcCalls().length, 0);
  assert.equal(hits.length, 0);
});

test("POST /api/auth/logout — Supabase 세션 끊기(내 토큰) · 응답 {}", async () => {
  const { call, hits, token } = await setup();
  assert.deepEqual(await call("POST", "/api/auth/logout"), { status: 200, body: {} });
  const out = hits.find((h) => h.url.includes("/auth/v1/logout"))!;
  assert.equal(out.headers.Authorization, `Bearer ${token}`);
});

test("GET /api/terms · /api/notice — 로그인 없이 열림 · 점검 중이면 끝나는 시각(한국 시간)", async () => {
  const a = await setup();
  assert.deepEqual(await a.call("GET", "/api/terms", undefined, false), { status: 200, body: { doc: "terms" } });
  assert.deepEqual(await a.call("GET", "/api/notice", undefined, false), { status: 200, body: { kind: "not-found", endTime: null } });
  const b = await setup({ notices: [{ ends_at: "2026-12-22T18:00:00+00:00" }] });
  assert.deepEqual(await b.call("GET", "/api/notice", undefined, false), { status: 200, body: { kind: "maintenance", endTime: "03:00" } });
  assert.ok(b.hits[0].url.includes("kind=eq.maintenance"));
});
