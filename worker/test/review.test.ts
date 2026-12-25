// ⑤ 월간 · 돌아보기 · 주 고르기 — 날짜별 숫자를 주로 묶는 계산(src/review.ts)과 경로
// 날짜별 숫자 자체는 supabase/tests/month_review_test.sql 이 맡는다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { history, pickerCells, pickerMonths, pickerYears, reviewBody, type Tally } from "../src/review.ts";
import type { WeekRule } from "../src/dates.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const MON: WeekRule = { start: "mon", swap: null };
const SUN: WeekRule = { start: "sun", swap: null };
const day = (date: string, total: number, done: number): Tally => ({ date, total, done });
const NOPLAN = { placed: 0, confirmed: false, touched: false };
const bars = (totals: [number, number][]) => ({ bars: totals.map(([total, done]) => ({ total, done })), goals: [] });

// 12/14 주: 4/6 · 12/21 주(이번 주): 1/5
const TALLIES = [day("2026-12-14", 2, 2), day("2026-12-16", 2, 1), day("2026-12-18", 2, 1), day("2026-12-22", 2, 0), day("2026-12-23", 3, 1)];

test("기본 주: 평일(수) = 지난주 · 이번 주는 색인에 없음", () => {
  const h = history(TALLIES, "2026-12-23", MON);
  assert.equal(h.max, "2026-12-14");
  assert.deepEqual(h.index.map((r) => [r.start, r.end, r.kind, r.done, r.total, r.rate, r.baseEmpty]), [["2026-12-14", "2026-12-20", "last", 4, 6, 67, false]]);
});

test("기본 주: 주말(토) = 이번 주 · 맨 위", () => {
  const h = history(TALLIES, "2026-12-26", MON);
  assert.equal(h.max, "2026-12-21");
  assert.deepEqual(h.index.map((r) => [r.start, r.kind, r.done, r.total]), [["2026-12-21", "this", 1, 5], ["2026-12-14", "last", 4, 6]]);
});

test("일요일 시작이면 주 경계가 하루 앞 (12/13 ~ 12/19 · 12/20 ~ 12/26)", () => {
  const h = history(TALLIES, "2026-12-23", SUN);
  assert.equal(h.max, "2026-12-13");
  assert.deepEqual(h.index.map((r) => [r.start, r.end, r.done, r.total]), [["2026-12-13", "2026-12-19", 4, 6]]);
});

test("기록이 없으면 색인 없음 → 돌아보기 empty", () => {
  const h = history([], "2026-12-23", MON);
  assert.deepEqual(h.index, []);
  const r = reviewBody(h, h.max, bars([[0, 0]]), NOPLAN);
  assert.equal(r.empty, true);
  assert.equal(r.gap, false);
});

test("쉬었던 주: 기본 주만 비어 있음 → gap · 마지막 기록 주 · [‹] 는 기록 주로 건너뜀 · [›] 없음", () => {
  const h = history([day("2026-11-30", 3, 2)], "2026-12-23", MON);
  assert.deepEqual(h.index.map((r) => [r.start, r.total, r.baseEmpty]), [["2026-12-14", 0, true], ["2026-12-07", 0, false], ["2026-11-30", 3, false]]);
  const r = reviewBody(h, "2026-12-14", bars([[0, 0]]), NOPLAN);
  assert.equal(r.gap, true);
  assert.equal(r.lastRecord, "2026-11-30");
  assert.deepEqual(r.nav, { prev: "2026-11-30", next: null });
  // 기록 주에서 [›] 는 기록 없는 12/7 주를 건너뛰고 기본 주로
  assert.deepEqual(reviewBody(h, "2026-11-30", bars([[3, 2]]), NOPLAN).nav, { prev: null, next: "2026-12-14" });
});

test("돌아보기 응답: 링 = 막대 합 · 주 정보 · 계획함 문구(평일 = 이번 주 · 주말 = 다음 주)", () => {
  const h = history(TALLIES, "2026-12-23", MON);
  const r = reviewBody(h, "2026-12-14", bars([[2, 2], [0, 0], [2, 1], [0, 0], [2, 1], [0, 0], [0, 0]]), { placed: 2, confirmed: false, touched: true });
  assert.deepEqual(r.meter, { total: 6, done: 4, rate: 67 });
  assert.deepEqual(r.week, { start: "2026-12-14", end: "2026-12-20", isCurrent: false, kind: "last" });
  assert.deepEqual(r.planned, { kind: "placed", week: "this", count: 2 });
  assert.equal(r.autoOnly, 0);
  const weekend = history(TALLIES, "2026-12-26", MON);
  assert.deepEqual(reviewBody(weekend, weekend.max, bars([[5, 1]]), { placed: 0, confirmed: true, touched: true }).planned, { kind: "confirmed", week: "next", count: 0 });
  assert.equal(reviewBody(h, h.max, bars([[6, 4]]), NOPLAN).planned, null);
});

test("주 고르기: 평일이면 이번 주는 진행 중(locked) · 첫 기록 주가 든 달의 앞 주까지 점선", () => {
  const h = history(TALLIES, "2026-12-23", MON);
  const cells = pickerCells(h);
  assert.deepEqual(cells.map((c) => [c.start, c.kind, c.week, c.rate]), [
    ["2026-12-21", "locked", 4, null],
    ["2026-12-14", "recorded", 3, 67],
    ["2026-12-07", "none", 2, null],
    ["2026-11-30", "none", 1, null],
  ]);
  assert.deepEqual(pickerYears(h), { today: "2026-12-23", years: [2026], defaultWeek: { start: "2026-12-14", kind: "last" }, inProgress: true });
});

test("주 고르기: 월 카드 · 월 평균은 끝난 주만 (완료 합 ÷ 예정 합) · 다른 해는 비어 있음", () => {
  const h = history([...TALLIES, day("2026-11-24", 4, 1)], "2026-12-26", MON);
  const m = pickerMonths(h, 2026);
  assert.deepEqual(m.months.map((x) => [x.key, x.average, x.lastWeek, x.cells.map((c) => c.kind).join(",")]), [
    ["2026-12", 45, 4, "none,none,recorded,recorded"],
    ["2026-11", 25, 4, "none,none,none,recorded"],
  ]);
  assert.equal(m.months[0].cells.find((c) => c.start === "2026-12-21")?.thisWeek, true);
  assert.deepEqual(pickerMonths(h, 2025), { year: 2025, months: [] });
});

// ── 경로 ──
const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };
async function setup(rpc: (fn: string, body: any) => Response) {
  resetJwksCache();
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, baseProfile(), { rpc });
  const token = await signToken(pair.privateKey, goodClaims());
  const call = async (path: string) => {
    let res: Response;
    try {
      res = await handleApi(new Request(`https://chagok.test${path}`, { headers: { Authorization: `Bearer ${token}` } }), env, { fetcher: sb.fetcher, samples: { samples: [], similar: null }, now: NOW });
    } catch (e) {
      res = errorResponse(e);
    }
    return { status: res.status, body: (await res.json()) as any };
  };
  const rpcCalls = () => sb.calls.filter((x) => x.url.includes("/rpc/")).map((x) => ({ fn: x.url.split("/rpc/")[1], args: x.body as Record<string, unknown> }));
  return { call, rpcCalls };
}
beforeEach(() => resetJwksCache());

test("GET /api/month — 1일 앞 7일 ~ 뒤 39일 · 그 달에 칸이 없으면 empty · 잘못된 달은 400", async () => {
  const days = { "2026-11-30": { cells: [{ goal: 1, state: "done" }] }, "2026-12-01": { cells: [] } };
  const { call, rpcCalls } = await setup(() => Response.json(days));
  const r = await call("/api/month?month=2026-12");
  assert.equal(r.status, 200);
  assert.deepEqual({ ...r.body, days: undefined }, { today: "2026-12-22", month: "2026-12", days: undefined, empty: true, year: 2026, monthNo: 12 });
  assert.deepEqual(rpcCalls()[0], { fn: "month_days", args: { p_from: "2026-11-24", p_to: "2027-01-09", p_today: "2026-12-22" } });
  assert.equal((await call("/api/month")).body.month, "2026-12");
  assert.equal((await call("/api/month?month=2026-13")).status, 400);
});

test("GET /api/review — 기본 주(지난주) · 계획할 주(평일 = 이번 주) 범위로 함수 호출", async () => {
  const { call, rpcCalls } = await setup((fn) => {
    if (fn === "day_tally") return Response.json([{ date: "2026-12-15", total: 2, done: 1 }]);
    if (fn === "review_week") return Response.json({ bars: [{ total: 2, done: 1 }], goals: [] });
    return Response.json({ placed: 0, confirmed: false, touched: false });
  });
  const r = await call("/api/review");
  assert.equal(r.status, 200);
  assert.deepEqual([r.body.week.start, r.body.meter.rate, r.body.empty, r.body.gap], ["2026-12-14", 50, false, false]);
  assert.deepEqual(rpcCalls(), [
    { fn: "day_tally", args: { p_from: "2000-01-01", p_to: "2026-12-20", p_today: "2026-12-22" } },
    { fn: "review_week", args: { p_from: "2026-12-14", p_to: "2026-12-20", p_today: "2026-12-22" } },
    { fn: "week_planned", args: { p_from: "2026-12-21", p_to: "2026-12-27" } },
  ]);
  await call("/api/review?week=2026-12-10");
  assert.deepEqual(rpcCalls()[4].args, { p_from: "2026-12-07", p_to: "2026-12-13", p_today: "2026-12-22" });
  assert.equal((await call("/api/review?week=last")).status, 400);
});

test("GET /api/week-picker/years · months — 연도 확인", async () => {
  const { call } = await setup(() => Response.json([{ date: "2026-12-15", total: 2, done: 1 }]));
  assert.deepEqual((await call("/api/week-picker/years")).body.years, [2026]);
  assert.equal((await call("/api/week-picker/months?year=2026")).body.months[0].key, "2026-12");
  assert.equal((await call("/api/week-picker/months?year=abc")).status, 400);
  assert.equal((await call("/api/week-picker/months")).status, 400);
});
