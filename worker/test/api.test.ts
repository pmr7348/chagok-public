import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, USER_ID, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };
const samples = { samples: [{ id: "english" }], similar: { id: "running" } };

async function setup(profile = baseProfile(), rpc?: (fn: string, body: any) => Response) {
  resetJwksCache(); // 키를 새로 만들 때마다 기억한 공개키를 비운다
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, profile, { rpc });
  const token = await signToken(pair.privateKey, goodClaims());
  const call = async (method: string, path: string, body?: unknown, auth = true) => {
    const req = new Request(`https://chagok.test${path}`, {
      method,
      headers: { ...(auth ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" },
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
  return { call, sb, token };
}

const onboarding = () => ({
  goal: { name: "영어 회화 늘리기", n: 1, category: "study", sampleId: "english" },
  period: { start: "2026-12-22", end: "2027-03-22" },
  subs: [{ id: "english-s1", name: "일상 표현 익히기" }],
  checklists: [{ id: "english-s1c1", name: "쉐도잉 20분", sub: "english-s1", days: ["mon", "wed", "fri"] }],
  firstDate: "2026-12-23",
});

beforeEach(() => resetJwksCache());

test("health: 로그인 없이 · 한국 날짜", async () => {
  const { call } = await setup();
  const r = await call("GET", "/api/health", undefined, false);
  assert.deepEqual(r, { status: 200, body: { ok: true, today: "2026-12-22" } });
});

test("로그인 없이 /api/me → 401 no-session", async () => {
  const { call } = await setup();
  assert.deepEqual(await call("GET", "/api/me", undefined, false), { status: 401, body: { error: "no-session" } });
});

test("아직 없는 API → 501 (묶음 ②~⑥)", async () => {
  const { call } = await setup();
  assert.equal((await call("GET", "/api/nothing-here")).status, 501);
});

test("GET /api/me — 가짜 서버와 같은 모양 { name, weekStart }", async () => {
  const { call, sb, token } = await setup();
  assert.deepEqual(await call("GET", "/api/me"), { status: 200, body: { name: "차곡이", weekStart: "mon", weekStartPrev: null, weekStartFrom: null } });
  // 사용자 토큰과 공개 키로 Supabase 를 부른다 (관리자 키 아님)
  const c = sb.calls[0];
  assert.equal(c.headers.Authorization, `Bearer ${token}`);
  assert.equal(c.headers.apikey, "sb_publishable_test");
  assert.ok(c.url.endsWith(`/rest/v1/profiles?id=eq.${USER_ID}&select=*`));
});

test("로그인 기록: 처음 + 약관 동의 → 동의 시각 기록 · 다음 = 목표 고르기", async () => {
  const { call, sb } = await setup();
  const r = await call("POST", "/api/auth/kakao", { terms: true, privacy: true });
  assert.deepEqual(r.body, { next: "goal-select" });
  assert.ok(sb.profile.terms_agreed_at);
  assert.equal(sb.profile.terms_version, "2026-12");
  assert.ok(sb.calls.some((c) => c.method === "POST" && c.url.endsWith("/rest/v1/events") && (c.body as any).name === "login"));
});

test("로그인 기록: 약관 동의 없이 처음 → 다음 = 약관 (기록 안 함)", async () => {
  const { call, sb } = await setup();
  assert.deepEqual((await call("POST", "/api/auth/kakao", {})).body, { next: "terms" });
  assert.equal(sb.profile.terms_agreed_at, null);
});

test("로그인 기록: 온보딩을 마친 사람 → 다음 = 오늘", async () => {
  const { call } = await setup({ ...baseProfile(), terms_agreed_at: "2026-12-20T00:00:00Z", onboarded_at: "2026-12-20T00:00:00Z" } as any);
  assert.deepEqual((await call("POST", "/api/auth/kakao")).body, { next: "today" });
});

test("주 시작 요일: 월 → 일 · 다음 주(12/28)부터 적용", async () => {
  const { call, sb } = await setup();
  const r = await call("PUT", "/api/me/week-start", { weekStart: "sun" });
  assert.deepEqual(r.body, { weekStart: "sun", appliesFrom: "2026-12-28" });
  assert.equal(sb.profile.week_start_prev, "mon");
  assert.equal(sb.profile.week_start_from, "2026-12-28");
});

test("주 시작 요일: 이상한 값 → 400", async () => {
  const { call } = await setup();
  assert.equal((await call("PUT", "/api/me/week-start", { weekStart: "fri" })).status, 400);
});

test("온보딩 첫 화면: 목표 고르기 · 기본 기간 90일 · 이번 주 남은 날 6일(화~일)", async () => {
  const { call } = await setup();
  const { body } = await call("GET", "/api/onboarding");
  assert.equal(body.step, "goal-select");
  assert.deepEqual(body.draft, { goal: null, start: "2026-12-22", end: "2027-03-22", subs: [], checklists: [] });
  assert.equal(body.daysLeft, 6);
  assert.deepEqual(body.samples, samples.samples);
});

test("온보딩 저장: 데이터베이스 함수 complete_onboarding 한 번 · 다음 = 오늘", async () => {
  let got: any = null;
  const { call } = await setup(baseProfile(), (fn, b) => {
    got = { fn, b };
    return Response.json({ next: "today", goal: "g", blocks: 37 });
  });
  const r = await call("POST", "/api/onboarding/complete", onboarding());
  assert.deepEqual(r, { status: 200, body: { next: "today" } });
  assert.equal(got.fn, "complete_onboarding");
  assert.equal(got.b.p.goal.sampleId, "english");
});

test("온보딩 저장: 잘못된 입력은 데이터베이스까지 가지 않고 400", async () => {
  const bad: [string, (o: any) => void][] = [
    ["색 번호 9", (o) => (o.goal.n = 9)],
    ["이름 없음", (o) => (o.goal.name = "  ")],
    ["분야 이상", (o) => (o.goal.category = "game")],
    ["기간 거꾸로", (o) => (o.period.end = "2026-12-01")],
    ["첫 배치일이 기간 밖", (o) => (o.firstDate = "2027-04-01")],
    ["날짜 형식 틀림", (o) => (o.period.start = "2026-13-40")],
    ["세부목표 없음", (o) => (o.subs = [])],
    ["요일 없음", (o) => (o.checklists[0].days = [])],
    ["요일 이상", (o) => (o.checklists[0].days = ["funday"])],
  ];
  for (const [name, mutate] of bad) {
    const { call, sb } = await setup();
    const o = onboarding();
    mutate(o);
    const r = await call("POST", "/api/onboarding/complete", o);
    assert.equal(r.status, 400, name);
    assert.equal(sb.calls.length, 0, `${name}: 데이터베이스를 부르지 않음`);
  }
});

test("데이터베이스가 입력 오류(22023)를 내면 400 · 권한 오류(42501)는 403", async () => {
  const { call } = await setup(baseProfile(), () => Response.json({ code: "22023" }, { status: 400 }));
  assert.equal((await call("POST", "/api/onboarding/complete", onboarding())).status, 400);
  const s2 = await setup(baseProfile(), () => Response.json({ code: "42501" }, { status: 403 }));
  assert.equal((await s2.call("POST", "/api/onboarding/complete", onboarding())).status, 403);
});
