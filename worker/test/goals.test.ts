// ④ 목표 — 목록 · 상세 · 만들기 · 고치기 · 지우기 · 되돌리기
// 계산은 supabase/tests/goals_test.sql 이 맡는다. 여기서는 경로 속 id · 주 경계 · 입력 확인 · 데이터베이스 함수 연결을 본다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };
const G = "22222222-2222-4222-8222-222222222222";
const S = "33333333-3333-4333-8333-333333333333";
const C = "44444444-4444-4444-8444-444444444444";

async function setup(profile: Record<string, unknown> = baseProfile(), rpc?: (fn: string, body: any) => Response) {
  resetJwksCache();
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, profile, { rpc: rpc ?? (() => Response.json({ id: "new-id" })) });
  const token = await signToken(pair.privateKey, goodClaims());
  const call = async (method: string, path: string, body?: unknown) => {
    const req = new Request(`https://chagok.test${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let res: Response;
    try {
      res = await handleApi(req, env, { fetcher: sb.fetcher, samples: { samples: [], similar: null }, now: NOW });
    } catch (e) {
      res = errorResponse(e);
    }
    return { status: res.status, body: (await res.json()) as any };
  };
  const rpcCalls = () => sb.calls.filter((x) => x.url.includes("/rpc/")).map((x) => ({ fn: x.url.split("/rpc/")[1], args: x.body as Record<string, unknown> }));
  return { call, rpcCalls };
}

beforeEach(() => resetJwksCache());

test("GET /api/goals — 이번 주(월 시작 12/21~27) 로 goal_list · 응답 그대로", async () => {
  const list = [{ id: G, name: "영어", rate: 17 }];
  const { call, rpcCalls } = await setup(baseProfile(), () => Response.json(list));
  assert.deepEqual(await call("GET", "/api/goals"), { status: 200, body: list });
  assert.deepEqual(rpcCalls(), [{ fn: "goal_list", args: { p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22" } }]);
});

test("GET /api/goals — 일요일 시작이면 12/20~26", async () => {
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "sun" }, () => Response.json([]));
  await call("GET", "/api/goals");
  assert.deepEqual([rpcCalls()[0].args.p_from, rpcCalls()[0].args.p_to], ["2026-12-20", "2026-12-26"]);
});

test("POST /api/goals — 가짜 서버와 같은 본문 · 이름 앞뒤 빈칸 정리 → { id }", async () => {
  const { call, rpcCalls } = await setup();
  const r = await call("POST", "/api/goals", { name: " 독서 ", n: 2, category: "reading", start: "2026-12-22", end: "2027-03-15" });
  assert.deepEqual(r, { status: 200, body: { id: "new-id" } });
  assert.deepEqual(rpcCalls(), [{ fn: "goal_create", args: { p: { name: "독서", n: 2, category: "reading", start: "2026-12-22", end: "2027-03-15" } } }]);
});

test("POST /api/goals — 분야 · 기간 · 색 · 이름이 잘못되면 400 (데이터베이스까지 안 감)", async () => {
  const { call, rpcCalls } = await setup();
  const ok = { name: "독서", n: 2, category: "reading", start: "2026-12-22", end: "2027-03-15" };
  for (const bad of [
    { ...ok, category: undefined },
    { ...ok, category: "music" },
    { ...ok, start: null },
    { ...ok, end: "2026-12-01" },
    { ...ok, n: 9 },
    { ...ok, n: "2" },
    { ...ok, name: "   " },
    { ...ok, name: "가".repeat(61) },
  ]) assert.equal((await call("POST", "/api/goals", bad)).status, 400, JSON.stringify(bad));
  assert.equal(rpcCalls().length, 0);
});

test("GET /api/goals/:id — 경로 속 id 로 goal_detail · 오늘", async () => {
  const detail = { goal: { id: G }, subGoals: [], counts: { sub: 0, check: 0, log: 0 } };
  const { call, rpcCalls } = await setup(baseProfile(), () => Response.json(detail));
  assert.deepEqual(await call("GET", `/api/goals/${G}`), { status: 200, body: detail });
  assert.deepEqual(rpcCalls(), [{ fn: "goal_detail", args: { p_goal: G, p_today: "2026-12-22" } }]);
});

test("GET /api/goals/:id — id 가 uuid 가 아니면 400 · 없는 목표(P0002)는 404", async () => {
  const { call } = await setup(baseProfile(), () => Response.json({ code: "P0002", message: "goal not found" }, { status: 400 }));
  assert.equal((await call("GET", "/api/goals/g1")).status, 400);
  assert.equal((await call("GET", `/api/goals/${G}`)).status, 404);
});

test("PUT /api/goals/:id — 기간 · 분야는 없어도 됨(null) · 함께 넘김", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("PUT", `/api/goals/${G}`, { name: "영어 회화", n: 4, category: "life", start: "2026-12-14", end: "2027-02-28" }), { status: 200, body: {} });
  assert.deepEqual(await call("PUT", `/api/goals/${G}`, { name: "영어 회화", n: 4, start: null, end: null }), { status: 200, body: {} });
  assert.deepEqual(rpcCalls(), [
    { fn: "goal_update", args: { p_goal: G, p: { name: "영어 회화", n: 4, category: "life", start: "2026-12-14", end: "2027-02-28" }, p_today: "2026-12-22" } },
    { fn: "goal_update", args: { p_goal: G, p: { name: "영어 회화", n: 4, category: null, start: null, end: null }, p_today: "2026-12-22" } },
  ]);
  assert.equal((await call("PUT", `/api/goals/${G}`, { name: "x", n: 1, start: "2026-12-14", end: null })).status, 400);
});

test("DELETE /api/goals/:id → goal_delete", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("DELETE", `/api/goals/${G}`), { status: 200, body: {} });
  assert.deepEqual(rpcCalls(), [{ fn: "goal_delete", args: { p_goal: G } }]);
});

test("POST /api/goals/:id/sub-goals — 기간 없으면 null(목표 기간) → { id }", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("POST", `/api/goals/${G}/sub-goals`, { name: "매일 읽기", start: null, end: null }), { status: 200, body: { id: "new-id" } });
  await call("POST", `/api/goals/${G}/sub-goals`, { name: "주말 읽기", start: "2026-12-26", end: "2027-01-31" });
  assert.deepEqual(rpcCalls(), [
    { fn: "sub_goal_create", args: { p_goal: G, p: { name: "매일 읽기", start: null, end: null } } },
    { fn: "sub_goal_create", args: { p_goal: G, p: { name: "주말 읽기", start: "2026-12-26", end: "2027-01-31" } } },
  ]);
  assert.equal((await call("POST", `/api/goals/${G}/sub-goals`, { name: "" })).status, 400);
});

test("PUT /api/sub-goals/:id → sub_goal_update", async () => {
  const { call, rpcCalls } = await setup();
  await call("PUT", `/api/sub-goals/${S}`, { name: "단어 500개", start: "2026-12-14", end: "2027-01-31" });
  assert.deepEqual(rpcCalls(), [{ fn: "sub_goal_update", args: { p_sub: S, p: { name: "단어 500개", start: "2026-12-14", end: "2027-01-31" }, p_today: "2026-12-22" } }]);
});

test("POST /api/sub-goals/:id/checklists — 요일 고정: 횟수 = 요일 수 · 겹침 정리 · 고른 기간을 넘김 (QA C-01)", async () => {
  const { call, rpcCalls } = await setup();
  await call("POST", `/api/sub-goals/${S}/checklists`, { name: "10쪽 읽기", repeat: "days", days: ["mon", "fri", "mon"], count: 3, start: "2026-12-14", end: "2027-01-31" });
  await call("POST", `/api/sub-goals/${S}/checklists`, { name: "서평", repeat: "count", days: ["wed"], count: 2 });
  assert.deepEqual(rpcCalls(), [
    { fn: "checklist_create", args: { p_sub: S, p: { name: "10쪽 읽기", repeat: "days", days: ["mon", "fri"], count: 2, start: "2026-12-14", end: "2027-01-31" }, p_today: "2026-12-22" } },
    { fn: "checklist_create", args: { p_sub: S, p: { name: "서평", repeat: "count", days: [], count: 2, start: null, end: null }, p_today: "2026-12-22" } },
  ]);
});

test("체크리스트 — 요일 0개 · 없는 요일 · 횟수 범위 밖 · 반복 방식 없음은 400", async () => {
  const { call, rpcCalls } = await setup();
  for (const bad of [
    { name: "x", repeat: "days", days: [] },
    { name: "x", repeat: "days", days: ["mon", "holiday"] },
    { name: "x", repeat: "count", count: 0 },
    { name: "x", repeat: "count", count: 8 },
    { name: "x", days: ["mon"] },
  ]) assert.equal((await call("PUT", `/api/checklists/${C}`, bad)).status, 400, JSON.stringify(bad));
  assert.equal(rpcCalls().length, 0);
});

test("PUT /api/checklists/:id → checklist_update · 오늘", async () => {
  const { call, rpcCalls } = await setup();
  await call("PUT", `/api/checklists/${C}`, { name: "쉐도잉 30분", repeat: "days", days: ["sat", "mon"], count: 3 });
  assert.deepEqual(rpcCalls(), [{ fn: "checklist_update", args: { p_checklist: C, p: { name: "쉐도잉 30분", repeat: "days", days: ["sat", "mon"], count: 2, start: null, end: null }, p_today: "2026-12-22" } }]);
});

test("DELETE /api/items/:id · POST /api/items/:id/restore", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("DELETE", `/api/items/${S}`), { status: 200, body: {} });
  assert.deepEqual(await call("POST", `/api/items/${S}/restore`), { status: 200, body: {} });
  assert.deepEqual(rpcCalls(), [
    { fn: "item_delete", args: { p_item: S } },
    { fn: "item_restore", args: { p_item: S } },
  ]);
});

test("경로 모양이 다르면 501 (id 자리가 비었거나 더 깊음)", async () => {
  const { call } = await setup();
  assert.equal((await call("GET", "/api/goals/")).status, 501);
  assert.equal((await call("GET", `/api/goals/${G}/extra`)).status, 501);
  assert.equal((await call("PATCH", `/api/goals/${G}`)).status, 501);
});
