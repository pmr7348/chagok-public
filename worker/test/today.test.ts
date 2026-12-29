// ② 오늘 — GET /api/today · POST /api/today/check · POST /api/today/missed
// 데이터베이스 함수의 계산은 supabase/tests/today_test.sql 이 맡는다. 여기서는 Worker 가 넘기는 값(주 경계 · 오늘 · 입력 확인)을 본다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };
const samples = { samples: [], similar: null };
const ITEM = "22222222-2222-4222-8222-222222222222";
const BLOCK = "33333333-3333-4333-8333-333333333333";

async function setup(profile: Record<string, unknown> = baseProfile(), rpc?: (fn: string, body: any) => Response) {
  resetJwksCache();
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, profile, { rpc: rpc ?? (() => Response.json({ ok: true })) });
  const token = await signToken(pair.privateKey, goodClaims());
  const call = async (method: string, path: string, body?: unknown) => {
    const req = new Request(`https://chagok.test${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let res: Response;
    try {
      res = await handleApi(req, env, { fetcher: sb.fetcher, samples, now: NOW });
    } catch (e) {
      res = errorResponse(e);
    }
    return { status: res.status, body: (await res.json()) as any };
  };
  const rpcCalls = () => sb.calls.filter((x) => x.url.includes("/rpc/")).map((x) => ({ fn: x.url.split("/rpc/")[1], args: x.body as Record<string, unknown> }));
  return { call, rpcCalls };
}

beforeEach(() => resetJwksCache());

test("GET /api/today — 오늘(12/22 화) · 월요일 시작 주 12/21~12/27 을 넘기고 응답을 그대로 돌려준다", async () => {
  const view = { today: "2026-12-22", date: "2026-12-22", items: [] };
  const { call, rpcCalls } = await setup(baseProfile(), () => Response.json(view));
  assert.deepEqual(await call("GET", "/api/today"), { status: 200, body: view });
  assert.deepEqual(rpcCalls(), [{ fn: "today_view", args: { p_date: "2026-12-22", p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22", p_first_to: null, p_missed_from: null } }]);
});

test("GET /api/today?date= — 그 날이 든 주 · 일요일 시작이면 12/20~12/26", async () => {
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "sun" });
  assert.equal((await call("GET", "/api/today?date=2026-12-24")).status, 200);
  assert.deepEqual(rpcCalls()[0].args, { p_date: "2026-12-24", p_from: "2026-12-20", p_to: "2026-12-26", p_today: "2026-12-22", p_first_to: null, p_missed_from: null });
});

test("GET /api/today — 요일을 바꾼 전환 주(월→일)는 6일", async () => {
  // 12/22 에 일요일 시작으로 바꿈 → 이번 주(12/21~27)는 그대로, 12/28 부터 6일 전환 주(12/28~1/2)
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "sun", week_start_prev: "mon", week_start_from: "2026-12-28" });
  await call("GET", "/api/today");
  await call("GET", "/api/today?date=2026-12-30");
  const [now, transition] = rpcCalls();
  assert.deepEqual([now.args.p_from, now.args.p_to], ["2026-12-21", "2026-12-27"]);
  assert.deepEqual([transition.args.p_from, transition.args.p_to], ["2026-12-28", "2027-01-02"]);
});

test("GET /api/today — 첫 배치일이 앞이면 그 주 마지막 날을 넘긴다 (아직 시작 전)", async () => {
  const { call, rpcCalls } = await setup({ ...baseProfile(), first_date: "2026-12-28" });
  await call("GET", "/api/today");
  assert.equal(rpcCalls()[0].args.p_first_to, "2027-01-03");
});

test("GET /api/today?date=잘못된 값 → 400", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("GET", "/api/today?date=2026-13-01"), { status: 400, body: { error: "bad-request" } });
  assert.equal(rpcCalls().length, 0);
});

test("POST /api/today/check — 가짜 서버와 같은 본문 { date, item, done } → {}", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("POST", "/api/today/check", { date: "2026-12-22", item: ITEM, done: true }), { status: 200, body: {} });
  assert.deepEqual(rpcCalls(), [{ fn: "today_check", args: { p_date: "2026-12-22", p_checklist: ITEM, p_done: true, p_block: null, p_today: "2026-12-22" } }]);
});

test("POST /api/today/check — 칸 id 를 함께 보내면 그 칸", async () => {
  const { call, rpcCalls } = await setup();
  await call("POST", "/api/today/check", { date: "2026-12-22", item: ITEM, done: false, id: BLOCK });
  assert.equal(rpcCalls()[0].args.p_block, BLOCK);
});

test("POST /api/today/check — 잘못된 입력은 데이터베이스까지 가지 않고 400", async () => {
  const { call, rpcCalls } = await setup();
  for (const b of [
    { date: "2026-12-22", item: "c1", done: true }, // 가짜 서버 id
    { date: "2026-12-22", item: ITEM, done: "yes" },
    { date: "어제", item: ITEM, done: true },
    { date: "2026-12-22", item: ITEM, done: true, id: "b-1" },
  ]) {
    assert.equal((await call("POST", "/api/today/check", b)).status, 400, JSON.stringify(b));
  }
  assert.equal(rpcCalls().length, 0);
});

test("POST /api/today/check — 칸을 못 찾으면(P0002) 404 · 앞날(22023) 400", async () => {
  const notFound = await setup(baseProfile(), () => Response.json({ code: "P0002" }, { status: 400 }));
  assert.deepEqual(await notFound.call("POST", "/api/today/check", { date: "2026-12-22", item: ITEM, done: true }), { status: 404, body: { error: "not-found" } });
  const future = await setup(baseProfile(), () => Response.json({ code: "22023" }, { status: 400 }));
  assert.deepEqual(await future.call("POST", "/api/today/check", { date: "2026-12-24", item: ITEM, done: true }), { status: 400, body: { error: "bad-request" } });
});

test("POST /api/today/missed — 다음 주로: 다음 주 첫날(12/28)을 Worker 가 계산해 넘긴다", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("POST", "/api/today/missed", { date: "2026-12-21", item: ITEM, action: "next-week" }), { status: 200, body: {} });
  assert.deepEqual(rpcCalls()[0], {
    fn: "today_missed",
    args: { p_date: "2026-12-21", p_checklist: ITEM, p_action: "next-week", p_target: null, p_next_week: "2026-12-28", p_today: "2026-12-22", p_block: null },
  });
});

test("POST /api/today/missed — 다음 주 첫날은 전환 주 규칙을 따른다 (일→월: 8일 전환 주)", async () => {
  // 일요일 시작이던 사람이 월요일로 바꿈 → 이번 주 12/20~26, 다음 주는 12/27(일)~1/3(일) 8일
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "mon", week_start_prev: "sun", week_start_from: "2026-12-27" });
  await call("POST", "/api/today/missed", { date: "2026-12-21", item: ITEM, action: "next-week" });
  assert.equal(rpcCalls()[0].args.p_next_week, "2026-12-27");
});

test("POST /api/today/missed — 다른 날로는 target 필요 · 모르는 action 400", async () => {
  const { call, rpcCalls } = await setup();
  assert.equal((await call("POST", "/api/today/missed", { date: "2026-12-21", item: ITEM, action: "move" })).status, 400);
  assert.equal((await call("POST", "/api/today/missed", { date: "2026-12-21", item: ITEM, action: "delete" })).status, 400);
  assert.equal(rpcCalls().length, 0);
  await call("POST", "/api/today/missed", { date: "2026-12-21", item: ITEM, action: "move", target: "2026-12-24" });
  assert.equal(rpcCalls()[0].args.p_target, "2026-12-24");
});

test("GET /api/today — 주 첫날이면 지난주 첫날부터 놓친 일을 찾는다 (flows F4 · QA D-01)", async () => {
  // 오늘 = 12/22(화). 바뀌는 주라 오늘이 주 첫날인 사용자
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "sun", week_start_prev: "mon", week_start_from: "2026-12-22" });
  await call("GET", "/api/today");
  const a = rpcCalls()[0].args as Record<string, string | null>;
  assert.equal(a.p_from, "2026-12-22");
  assert.ok(a.p_missed_from !== null && a.p_missed_from < "2026-12-22");
  await call("GET", "/api/today?date=2026-12-23");
  assert.equal((rpcCalls()[1].args as Record<string, unknown>).p_missed_from, null);
});
