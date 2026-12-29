// ③ 주간 계획 — GET /api/week-plan · POST place · move · unplace · confirm
// 계산은 supabase/tests/week_plan_test.sql 이 맡는다. 여기서는 Worker 가 넘기는 주 경계 · 입력 확인을 본다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };
const ITEM = "22222222-2222-4222-8222-222222222222";
const BLOCK = "33333333-3333-4333-8333-333333333333";

async function setup(profile: Record<string, unknown> = baseProfile(), rpc?: (fn: string, body: any) => Response) {
  resetJwksCache();
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, profile, { rpc: rpc ?? (() => Response.json({ ids: ["n1"] })) });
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

test("GET /api/week-plan — 이번 주(12/21~27) · ?week= 그 날이 든 주", async () => {
  const view = { weekStart: "2026-12-21", mode: "default" };
  const { call, rpcCalls } = await setup(baseProfile(), () => Response.json(view));
  assert.deepEqual(await call("GET", "/api/week-plan"), { status: 200, body: view });
  await call("GET", "/api/week-plan?week=2027-01-01");
  assert.deepEqual(rpcCalls().map((c) => c.args), [
    { p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22" },
    { p_from: "2026-12-28", p_to: "2027-01-03", p_today: "2026-12-22" },
  ]);
});

test("GET /api/week-plan — 일요일 시작 · 잘못된 week 는 400", async () => {
  const { call, rpcCalls } = await setup({ ...baseProfile(), week_start: "sun" });
  await call("GET", "/api/week-plan");
  assert.deepEqual([rpcCalls()[0].args.p_from, rpcCalls()[0].args.p_to], ["2026-12-20", "2026-12-26"]);
  assert.equal((await call("GET", "/api/week-plan?week=next")).status, 400);
});

test("POST place — 가짜 서버와 같은 본문 → { ids } · 시간은 HH:MM 로", async () => {
  const { call, rpcCalls } = await setup();
  const r = await call("POST", "/api/week-plan/place", { tray: `tc-${ITEM}`, item: ITEM, dates: ["2026-12-24", "2026-12-26"], time: "07:30:00", week: "2026-12-21" });
  assert.deepEqual(r, { status: 200, body: { ids: ["n1"] } });
  assert.deepEqual(rpcCalls()[0], {
    fn: "week_place",
    args: { p_tray: `tc-${ITEM}`, p_item: ITEM, p_dates: ["2026-12-24", "2026-12-26"], p_time: "07:30", p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22" },
  });
});

test("POST place — 시간 없음(null) · week 없으면 첫 날짜의 주", async () => {
  const { call, rpcCalls } = await setup();
  await call("POST", "/api/week-plan/place", { tray: `tr-${BLOCK}`, item: ITEM, dates: ["2026-12-29"], time: null });
  assert.deepEqual([rpcCalls()[0].args.p_time, rpcCalls()[0].args.p_from, rpcCalls()[0].args.p_to], [null, "2026-12-28", "2027-01-03"]);
});

test("POST place — 잘못된 입력은 400 (가짜 서버 트레이 id · 빈 날짜 · 이상한 시간)", async () => {
  const { call, rpcCalls } = await setup();
  for (const b of [
    { tray: "t1", item: ITEM, dates: ["2026-12-24"], time: null },
    { tray: `tc-${ITEM}`, item: ITEM, dates: [], time: null },
    { tray: `tc-${ITEM}`, item: ITEM, dates: ["2026-12-24"], time: "25:00" },
    { tray: `tx-${ITEM}`, item: ITEM, dates: ["2026-12-24"], time: null },
  ]) {
    assert.equal((await call("POST", "/api/week-plan/place", b)).status, 400, JSON.stringify(b));
  }
  assert.equal(rpcCalls().length, 0);
});

test("POST move — 옮길 날이 든 주를 넘긴다 · undo", async () => {
  const { call, rpcCalls } = await setup();
  assert.deepEqual(await call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-26" }), { status: 200, body: {} });
  await call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-24", undo: true });
  assert.deepEqual(rpcCalls().map((c) => c.args), [
    { p_block: BLOCK, p_date: "2026-12-26", p_undo: false, p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22", p_set_time: false, p_time: null },
    { p_block: BLOCK, p_date: "2026-12-24", p_undo: true, p_from: "2026-12-21", p_to: "2026-12-27", p_today: "2026-12-22", p_set_time: false, p_time: null },
  ]);
});

test("POST unplace · confirm — 주 첫날로 맞춰 넘긴다", async () => {
  const { call, rpcCalls } = await setup();
  await call("POST", "/api/week-plan/unplace", { block: BLOCK, item: ITEM, week: "2026-12-23" });
  await call("POST", "/api/week-plan/unplace", { block: BLOCK, item: ITEM, week: "2026-12-21", undo: true });
  await call("POST", "/api/week-plan/confirm", { week: "2026-12-25" });
  assert.deepEqual(rpcCalls(), [
    { fn: "week_unplace", args: { p_block: BLOCK, p_undo: false, p_week: "2026-12-21", p_today: "2026-12-22" } },
    { fn: "week_unplace", args: { p_block: BLOCK, p_undo: true, p_week: "2026-12-21", p_today: "2026-12-22" } },
    { fn: "week_confirm", args: { p_week: "2026-12-21" } },
  ]);
});

test("POST move · unplace — 남의 칸(P0002)은 404 · 가짜 서버 칸 id 는 400", async () => {
  const notFound = await setup(baseProfile(), () => Response.json({ code: "P0002" }, { status: 400 }));
  assert.deepEqual(await notFound.call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-26" }), { status: 404, body: { error: "not-found" } });
  assert.equal((await notFound.call("POST", "/api/week-plan/unplace", { block: "b-2026-12-16-c1-0", item: "c1", week: "2026-12-21" })).status, 400);
});

test("POST move — time 이 있을 때만 시간을 바꾼다 · null 은 시간 미정 · 잘못된 시간은 400 (QA B-04)", async () => {
  const { call, rpcCalls } = await setup();
  await call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-26", time: "10:00" });
  await call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-26", time: null });
  assert.deepEqual(rpcCalls().map((c) => [c.args.p_set_time, c.args.p_time]), [[true, "10:00"], [true, null]]);
  assert.equal((await call("POST", "/api/week-plan/move", { block: BLOCK, date: "2026-12-26", time: "25:00" })).status, 400);
});
