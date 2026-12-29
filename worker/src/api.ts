// /api/* — 가짜 서버(src/mocks/api.ts)와 같은 경로 · 같은 응답 모양을 진짜 데이터로 답한다
// ① 로그인 기록 · 내 정보 · 주 시작 요일 · 온보딩 · ② 오늘 · ③ 주간 계획 · ④ 목표 · ⑤ 월간 · 돌아보기 · 주 고르기 · ⑥ 지난 목표 · 로그아웃 · 탈퇴 · 약관 · 안내. 없는 경로는 501 (묶음 ②~⑥ 에서 채운다 — backend/PLAN.md 4절)
import { requireUser, type User } from "./auth.ts";
import { makeDb, type Db, type Env } from "./db.ts";
import { HttpError, body, json } from "./http.ts";
import { kakaoCallback, kakaoStart } from "./kakao.ts";
import { debugPage } from "./debug.ts";
import { kakaoUnlinked } from "./unlink.ts";
import { baseWeek, history, isWeekend, pickerMonths, pickerYears, reviewBody, type Planned, type ReviewWeek, type Tally } from "./review.ts";
import { WEEKDAYS, addDays, changeWeekStart, isDate, kstToday, nextWeekStart, prevWeekStart, weekDates, weekRange, weekStart, type StartDay, type Weekday, type WeekRule } from "./dates.ts";

export type Profile = {
  id: string;
  nickname: string;
  week_start: StartDay;
  week_start_prev: StartDay | null;
  week_start_from: string | null;
  terms_agreed_at: string | null;
  onboarded_at: string | null;
  first_date: string | null;
};

/** 지금 약관 판 — 약관 문서를 바꾸면 올리고, 다시 동의를 받는다 */
export const TERMS_VERSION = "2026-12";
/** 온보딩 기본 기간 (가짜 서버: 오늘 + 90일) */
const DEFAULT_PERIOD_DAYS = 90;

export const ruleOf = (p: Profile): WeekRule => ({
  start: p.week_start,
  swap: p.week_start_prev && p.week_start_from ? { from: p.week_start_prev, at: p.week_start_from } : null,
});

async function profileOf(db: Db, user: User): Promise<Profile> {
  const rows = await db.select<Profile>(`profiles?id=eq.${user.id}&select=*`);
  if (!rows[0]) throw new HttpError(401, "no-profile");
  return rows[0];
}

/** 온보딩 추천 목표 — 화면 문구(content.json)에서 만든 것을 진입점이 넘겨준다 (테스트는 가짜를 넘긴다) */
export type Samples = { samples: unknown[]; similar: unknown };
export type Deps = { fetcher?: typeof fetch; samples: Samples; now?: number };

/** id: 경로 속 :id (예: /api/goals/:id) */
type Ctx = { req: Request; env: Env; user: User; db: Db; today: string; url: URL; deps: Deps; id: string };
type Handler = (c: Ctx) => Promise<Response>;

// ── ① 로그인 · 내 정보 · 온보딩 ───────────────────────────────────
const routes: Record<string, Handler> = {
  /** 카카오 로그인에서 돌아온 직후 — 약관 동의를 기록하고 다음 화면을 알려 준다 (가짜 서버: { next: "goal-select" }) */
  "POST /api/auth/kakao": async (c) => {
    const p = await profileOf(c.db, c.user);
    const agree = await body<{ terms?: boolean; privacy?: boolean }>(c.req).catch(() => ({}) as { terms?: boolean; privacy?: boolean });
    if (!p.terms_agreed_at) {
      if (!(agree.terms && agree.privacy)) return json({ next: "terms" });
      await c.db.update(`profiles?id=eq.${c.user.id}`, { terms_agreed_at: new Date().toISOString(), terms_version: TERMS_VERSION });
    }
    await c.db.insert("events", { name: "login" });
    return json({ next: p.onboarded_at ? "today" : "goal-select" });
  },

  /** 로그아웃 — Supabase 세션(갱신 토큰)을 끊는다. 실패해도 화면은 로그아웃한다 */
  "POST /api/auth/logout": async (c) => {
    const fetcher = c.deps.fetcher ?? fetch;
    await fetcher(`${c.env.SUPABASE_URL}/auth/v1/logout?scope=local`, {
      method: "POST",
      headers: { apikey: c.env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${c.user.token}` },
    }).catch(() => undefined);
    return json({});
  },

  "GET /api/me": async (c) => {
    const p = await profileOf(c.db, c.user);
    // weekStartPrev · weekStartFrom: 바꾼 요일이 아직 적용되기 전이면 화면이 전환 주를 같은 규칙으로 계산한다 (가짜 서버에는 없는 칸)
    return json({ name: p.nickname, weekStart: p.week_start, weekStartPrev: p.week_start_prev, weekStartFrom: p.week_start_from });
  },

  /** 주 시작 요일 — 이번 주가 끝난 다음 날부터 적용 (전환 주 한 번) */
  "PUT /api/me/week-start": async (c) => {
    const { weekStart } = await body<{ weekStart?: string }>(c.req);
    if (weekStart !== "mon" && weekStart !== "sun") throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    const next = changeWeekStart(ruleOf(p), weekStart, c.today);
    await c.db.update(`profiles?id=eq.${c.user.id}`, {
      week_start: next.start,
      week_start_prev: next.swap?.from ?? null,
      week_start_from: next.swap?.at ?? null,
    });
    return json({ weekStart: next.start, appliesFrom: next.swap?.at ?? null });
  },

  /** 온보딩 첫 화면 — 실사용자는 언제나 「목표 고르기」에서 시작한다 */
  "GET /api/onboarding": async (c) => {
    const p = await profileOf(c.db, c.user);
    const days = weekDates(c.today, ruleOf(p));
    return json({
      step: "goal-select",
      category: "all",
      draft: { goal: null, start: c.today, end: addDays(c.today, DEFAULT_PERIOD_DAYS), subs: [], checklists: [] },
      today: c.today,
      daysLeft: days.filter((d) => d >= c.today).length,
      samples: c.deps.samples.samples,
      similar: c.deps.samples.similar,
      weekdays: WEEKDAYS,
    });
  },

  /** 온보딩 저장 — 목표 · 세부목표 · 체크리스트 · 첫 칸을 한 번에 (데이터베이스 함수 complete_onboarding) */
  "POST /api/onboarding/complete": async (c) => {
    const input = validateOnboarding(await body<unknown>(c.req));
    const res = await c.db.rpc<{ next: string }>("complete_onboarding", { p: input });
    return json({ next: res.next });
  },
};

// ── ② 오늘 ──────────────────────────────────────────────────────
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

Object.assign(routes, {
  /** 오늘(또는 ?date= 그 날) 할 일 · 요일 띠 · 놓친 일 · 목표별 이번 주 (데이터베이스 함수 today_view) */
  "GET /api/today": async (c) => {
    const p = await profileOf(c.db, c.user);
    const rule = ruleOf(p);
    const date = c.url.searchParams.get("date") ?? c.today;
    if (!isDate(date)) throw new HttpError(400, "bad-request");
    const [from, to] = weekRange(date, rule);
    // 주 첫날에는 지난주 놓친 일도 옮길 수 있게 함께 보인다 (flows F4 · QA D-01)
    const missedFrom = date === c.today && c.today === from ? prevWeekStart(from, rule) : null;
    const firstTo = p.first_date && p.first_date > c.today ? weekRange(p.first_date, rule)[1] : null;
    return json(await c.db.rpc("today_view", { p_date: date, p_from: from, p_to: to, p_today: c.today, p_first_to: firstTo, p_missed_from: missedFrom }));
  },

  /** 체크 · 체크 취소 — 화면은 체크리스트 id(item)를 보낸다. 칸 id(id)를 함께 보내면 그 칸을 바꾼다 */
  "POST /api/today/check": async (c) => {
    const b = await body<{ date?: unknown; item?: unknown; done?: unknown; id?: unknown }>(c.req);
    if (!isDate(b.date) || !isId(b.item) || typeof b.done !== "boolean" || (b.id !== undefined && !isId(b.id))) throw new HttpError(400, "bad-request");
    await c.db.rpc("today_check", { p_date: b.date, p_checklist: b.item, p_done: b.done, p_block: b.id ?? null, p_today: c.today });
    return json({});
  },

  /** 놓친 일 — done(완료로) · move(다른 날로 · target) · next-week(다음 주 트레이로) · undo(되돌리기) */
  "POST /api/today/missed": async (c) => {
    const b = await body<{ date?: unknown; item?: unknown; action?: unknown; target?: unknown; id?: unknown }>(c.req);
    const actions = ["done", "move", "next-week", "undo"];
    if (!isDate(b.date) || !isId(b.item) || typeof b.action !== "string" || !actions.includes(b.action) || (b.id !== undefined && !isId(b.id))) throw new HttpError(400, "bad-request");
    if (b.action === "move" && !isDate(b.target)) throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    const rule = ruleOf(p);
    await c.db.rpc("today_missed", {
      p_date: b.date,
      p_checklist: b.item,
      p_action: b.action,
      p_target: b.action === "move" ? b.target : null,
      p_next_week: nextWeekStart(weekStart(c.today, rule), rule),
      p_today: c.today,
      p_block: b.id ?? null,
    });
    return json({});
  },
} satisfies Record<string, Handler>);

// ── ③ 주간 계획 ──────────────────────────────────────────────────
const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const isTray = (v: unknown): v is string => typeof v === "string" && /^(tc|tr|ty)-/.test(v) && isId(v.slice(3));

Object.assign(routes, {
  /** 한 주 칸 · 트레이 · 화면 모드 (?week= 그 날이 든 주 · 데이터베이스 함수 week_view) */
  "GET /api/week-plan": async (c) => {
    const p = await profileOf(c.db, c.user);
    const anchor = c.url.searchParams.get("week") ?? c.today;
    if (!isDate(anchor)) throw new HttpError(400, "bad-request");
    const [from, to] = weekRange(anchor, ruleOf(p));
    return json(await c.db.rpc("week_view", { p_from: from, p_to: to, p_today: c.today }));
  },

  /** 트레이 항목을 고른 날들에 놓기 — 시간이 없으면 시간 미정 · 돌려주는 값 { ids } */
  "POST /api/week-plan/place": async (c) => {
    const b = await body<{ tray?: unknown; item?: unknown; dates?: unknown; time?: unknown; week?: unknown }>(c.req);
    const dates = b.dates;
    if (!isTray(b.tray) || !isId(b.item) || !Array.isArray(dates) || dates.length < 1 || dates.length > 7 || !dates.every(isDate)) throw new HttpError(400, "bad-request");
    if (b.time !== undefined && b.time !== null && !isTime(String(b.time).slice(0, 5))) throw new HttpError(400, "bad-request");
    if (b.week !== undefined && !isDate(b.week)) throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    const [from, to] = weekRange((b.week as string | undefined) ?? dates[0], ruleOf(p));
    const res = await c.db.rpc<{ ids: string[] }>("week_place", {
      p_tray: b.tray,
      p_item: b.item,
      p_dates: dates,
      p_time: b.time ? String(b.time).slice(0, 5) : null,
      p_from: from,
      p_to: to,
      p_today: c.today,
    });
    return json({ ids: res.ids });
  },

  /** 칸을 같은 주 다른 날 · 다른 시간으로 (time 키가 있을 때만 시간을 바꾼다 · null = 시간 미정 · undo: 원래 날 · 시간으로) */
  "POST /api/week-plan/move": async (c) => {
    const b = await body<{ block?: unknown; date?: unknown; time?: unknown; undo?: unknown }>(c.req);
    if (!isId(b.block) || !isDate(b.date)) throw new HttpError(400, "bad-request");
    const setTime = b.time !== undefined;
    if (setTime && b.time !== null && !isTime(String(b.time).slice(0, 5))) throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    const [from, to] = weekRange(b.date, ruleOf(p));
    await c.db.rpc("week_move", { p_block: b.block, p_date: b.date, p_undo: b.undo === true, p_from: from, p_to: to, p_today: c.today, p_set_time: setTime, p_time: setTime && b.time !== null ? String(b.time).slice(0, 5) : null });
    return json({});
  },

  /** 배치 취소 → 트레이로 (undo: 다시 놓기) */
  "POST /api/week-plan/unplace": async (c) => {
    const b = await body<{ block?: unknown; week?: unknown; undo?: unknown }>(c.req);
    if (!isId(b.block) || !isDate(b.week)) throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    await c.db.rpc("week_unplace", { p_block: b.block, p_undo: b.undo === true, p_week: weekStart(b.week, ruleOf(p)), p_today: c.today });
    return json({});
  },

  /** 「이번 주 계획 확인」 */
  "POST /api/week-plan/confirm": async (c) => {
    const b = await body<{ week?: unknown }>(c.req);
    if (!isDate(b.week)) throw new HttpError(400, "bad-request");
    const p = await profileOf(c.db, c.user);
    await c.db.rpc("week_confirm", { p_week: weekStart(b.week, ruleOf(p)) });
    return json({});
  },
} satisfies Record<string, Handler>);

// ── 입력 확인 (데이터베이스도 한 번 더 막지만, 여기서 먼저 400 으로) ─────────
const CATEGORIES = ["health", "study", "reading", "life", "other"];
const text = (v: unknown, max = 60): v is string => typeof v === "string" && v.trim().length > 0 && [...v].length <= max;

// ── ④ 목표 ──────────────────────────────────────────────────────
type GoalBody = { name?: unknown; n?: unknown; category?: unknown; start?: unknown; end?: unknown };
type ItemBody = { name?: unknown; start?: unknown; end?: unknown; repeat?: unknown; days?: unknown; count?: unknown };
const bad = () => new HttpError(400, "bad-request");
const needId = (id: string) => {
  if (!isId(id)) throw bad();
  return id;
};
/** 기간: 둘 다 있거나 둘 다 없거나(null) · 끝날 ≥ 시작일 */
function period(b: { start?: unknown; end?: unknown }, required: boolean) {
  const none = (v: unknown) => v === undefined || v === null;
  if (none(b.start) && none(b.end) && !required) return { start: null, end: null };
  if (!isDate(b.start) || !isDate(b.end) || b.end < b.start) throw bad();
  return { start: b.start, end: b.end };
}
function goalInput(b: GoalBody, create: boolean) {
  if (!text(b.name) || !Number.isInteger(b.n) || (b.n as number) < 1 || (b.n as number) > 8) throw bad();
  if (create ? !CATEGORIES.includes(b.category as string) : b.category !== undefined && b.category !== null && !CATEGORIES.includes(b.category as string)) throw bad();
  return { name: b.name.trim(), n: b.n, category: b.category ?? null, ...period(b, create) };
}
function checklistInput(b: ItemBody) {
  if (!text(b.name) || (b.repeat !== "days" && b.repeat !== "count")) throw bad();
  const days = Array.isArray(b.days) ? [...new Set(b.days)] : [];
  if (days.some((d) => !WEEKDAYS.includes(d as Weekday))) throw bad();
  if (b.repeat === "days" && days.length === 0) throw bad();
  if (b.repeat === "count" && (!Number.isInteger(b.count) || (b.count as number) < 1 || (b.count as number) > 7)) throw bad();
  // 기간은 세부목표 기간 안에서만 (데이터베이스가 확인) · 보내지 않으면 세부목표 기간을 따른다
  return { name: b.name.trim(), repeat: b.repeat, days: b.repeat === "days" ? days : [], count: b.repeat === "count" ? b.count : days.length, ...period(b, false) };
}

Object.assign(routes, {
  /** 진행 중인 목표 · 이번 주 달성률 (데이터베이스 함수 goal_list) */
  "GET /api/goals": async (c) => {
    const p = await profileOf(c.db, c.user);
    const [from, to] = weekRange(c.today, ruleOf(p));
    return json(await c.db.rpc("goal_list", { p_from: from, p_to: to, p_today: c.today }));
  },
  "POST /api/goals": async (c) => {
    const input = goalInput(await body<GoalBody>(c.req), true);
    return json(await c.db.rpc("goal_create", { p: input }));
  },
  /** 목표 · 세부목표 · 체크리스트 · 누적 달성률 · 지우기 확인용 수 */
  "GET /api/goals/:id": async (c) => json(await c.db.rpc("goal_detail", { p_goal: needId(c.id), p_today: c.today })),
  "PUT /api/goals/:id": async (c) => {
    const id = needId(c.id);
    const input = goalInput(await body<GoalBody>(c.req), false);
    await c.db.rpc("goal_update", { p_goal: id, p: input, p_today: c.today });
    return json({});
  },
  "DELETE /api/goals/:id": async (c) => {
    await c.db.rpc("goal_delete", { p_goal: needId(c.id) });
    return json({});
  },
  "POST /api/goals/:id/sub-goals": async (c) => {
    const id = needId(c.id);
    const b = await body<ItemBody>(c.req);
    if (!text(b.name)) throw bad();
    return json(await c.db.rpc("sub_goal_create", { p_goal: id, p: { name: b.name.trim(), ...period(b, false) } }));
  },
  "PUT /api/sub-goals/:id": async (c) => {
    const id = needId(c.id);
    const b = await body<ItemBody>(c.req);
    if (!text(b.name)) throw bad();
    await c.db.rpc("sub_goal_update", { p_sub: id, p: { name: b.name.trim(), ...period(b, false) }, p_today: c.today });
    return json({});
  },
  "POST /api/sub-goals/:id/checklists": async (c) => {
    const id = needId(c.id);
    const input = checklistInput(await body<ItemBody>(c.req));
    return json(await c.db.rpc("checklist_create", { p_sub: id, p: input, p_today: c.today }));
  },
  "PUT /api/checklists/:id": async (c) => {
    const id = needId(c.id);
    const input = checklistInput(await body<ItemBody>(c.req));
    await c.db.rpc("checklist_update", { p_checklist: id, p: input, p_today: c.today });
    return json({});
  },
  /** 세부목표 · 체크리스트 지우기 (되돌리기용 표시) · 되돌리기 */
  "DELETE /api/items/:id": async (c) => {
    await c.db.rpc("item_delete", { p_item: needId(c.id) });
    return json({});
  },
  "POST /api/items/:id/restore": async (c) => {
    await c.db.rpc("item_restore", { p_item: needId(c.id) });
    return json({});
  },
} satisfies Record<string, Handler>);

export function validateOnboarding(raw: unknown) {
  const bad = () => new HttpError(400, "bad-request");
  if (!raw || typeof raw !== "object") throw bad();
  const b = raw as Record<string, any>;
  const g = b.goal;
  if (!g || !text(g.name) || !Number.isInteger(g.n) || g.n < 1 || g.n > 8) throw bad();
  if (g.category !== undefined && !CATEGORIES.includes(g.category)) throw bad();
  if (g.sampleId !== undefined && g.sampleId !== null && !text(g.sampleId, 40)) throw bad();
  const { start, end } = b.period ?? {};
  if (!isDate(start) || !isDate(end) || end < start) throw bad();
  if (!isDate(b.firstDate) || b.firstDate < start || b.firstDate > end) throw bad();
  if (!Array.isArray(b.subs) || b.subs.length < 1 || b.subs.length > 12) throw bad();
  for (const s of b.subs) if (!s || !text(s.id, 80) || !text(s.name)) throw bad();
  if (!Array.isArray(b.checklists) || b.checklists.length > 60) throw bad();
  for (const k of b.checklists) {
    if (!k || !text(k.name) || (k.sub !== undefined && !text(k.sub, 80))) throw bad();
    if (!Array.isArray(k.days) || k.days.length < 1 || k.days.some((d: unknown) => !WEEKDAYS.includes(d as Weekday))) throw bad();
  }
  return {
    goal: { name: g.name.trim(), n: g.n, category: g.category ?? "other", sampleId: g.sampleId ?? null },
    period: { start, end },
    subs: b.subs.map((s: { id: string; name: string }) => ({ id: s.id, name: s.name.trim() })),
    checklists: b.checklists.map((k: { id?: string; name: string; sub?: string; days: Weekday[] }) => ({ id: k.id, name: k.name.trim(), sub: k.sub, days: [...new Set(k.days)] })),
    firstDate: b.firstDate,
  };
}

// ── ⑤ 월간 · 돌아보기 · 주 고르기 ─────────────────────────────────
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
/** 기록 색인의 출처 — 첫 기록부터 기본 주 끝까지 날짜별 예정 · 완료 */
async function historyOf(c: Ctx) {
  const rule = ruleOf(await profileOf(c.db, c.user));
  const to = weekRange(baseWeek(c.today, rule), rule)[1];
  const tallies = await c.db.rpc<Tally[]>("day_tally", { p_from: "2000-01-01", p_to: to, p_today: c.today });
  return history(tallies, c.today, rule);
}

Object.assign(routes, {
  /** 한 달 달력 — 그 달 1일 앞 7일 ~ 뒤 39일의 날별 칸 · 달성률 · 할 일 (데이터베이스 함수 month_days) */
  "GET /api/month": async (c) => {
    const month = c.url.searchParams.get("month") ?? c.today.slice(0, 7);
    if (!MONTH.test(month)) throw new HttpError(400, "bad-request");
    const first = `${month}-01`;
    const days = await c.db.rpc<Record<string, { cells: unknown[] }>>("month_days", { p_from: addDays(first, -7), p_to: addDays(first, 39), p_today: c.today });
    const empty = !Object.entries(days).some(([d, v]) => d.startsWith(month) && v.cells.length > 0);
    return json({ today: c.today, month, days, empty, year: Number(month.slice(0, 4)), monthNo: Number(month.slice(5, 7)) });
  },

  /** 돌아보기 — ?week= 그 날이 든 주 (없으면 기본 주) · 링 · 요일 막대 · 목표별 · 주 넘기기 · 쉬었던 주 · 계획함 */
  "GET /api/review": async (c) => {
    const anyDate = c.url.searchParams.get("week");
    if (anyDate !== null && !isDate(anyDate)) throw new HttpError(400, "bad-request");
    const h = await historyOf(c);
    const [from, to] = weekRange(anyDate ?? h.max, h.rule);
    const planFrom = isWeekend(c.today) ? nextWeekStart(h.thisWs, h.rule) : h.thisWs;
    const planTo = weekRange(planFrom, h.rule)[1];
    const week = await c.db.rpc<ReviewWeek>("review_week", { p_from: from, p_to: to, p_today: c.today });
    const planned = await c.db.rpc<Planned>("week_planned", { p_from: planFrom, p_to: planTo });
    return json(reviewBody(h, from, week, planned));
  },

  /** 주 고르기 — 볼 것이 있는 연도 · 기본 주 · 이번 주 진행 중 여부 */
  "GET /api/week-picker/years": async (c) => json(pickerYears(await historyOf(c))),

  /** 주 고르기 — 그 해의 월 카드 (주 칸 · 월 평균) */
  "GET /api/week-picker/months": async (c) => {
    const year = Number(c.url.searchParams.get("year"));
    if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new HttpError(400, "bad-request");
    return json(pickerMonths(await historyOf(c), year));
  },
} satisfies Record<string, Handler>);

// ── ⑥ 지난 목표 · 탈퇴 ──────────────────────────────────────────
type RestartBody = { name?: unknown; start?: unknown; end?: unknown };

Object.assign(routes, {
  /** 끝난 목표 (최근에 끝난 것부터) */
  "GET /api/past-goals": async (c) => json({ items: await c.db.rpc("past_goal_list", { p_today: c.today }), selected: null }),
  "GET /api/past-goals/:id": async (c) => json(await c.db.rpc("past_goal_detail", { p_goal: needId(c.id), p_today: c.today })),
  /** 다시 시작 — 구조 복사 + 새 기간 · 이름을 비우면 원래 이름 → { id } */
  "POST /api/past-goals/:id/restart": async (c) => {
    const id = needId(c.id);
    const b = await body<RestartBody>(c.req);
    if (b.name !== undefined && b.name !== null && (typeof b.name !== "string" || [...b.name].length > 60)) throw bad();
    const p = period(b, true);
    return json(await c.db.rpc("goal_restart", { p_goal: id, p: { name: typeof b.name === "string" ? b.name.trim() : "", ...p }, p_today: c.today }));
  },
  "DELETE /api/past-goals/:id": async (c) => {
    await c.db.rpc("goal_delete", { p_goal: needId(c.id) });
    return json({});
  },

  /** 탈퇴하면 지워지는 것의 수 */
  "GET /api/withdraw/summary": async (c) => json({ ...(await c.db.rpc<Record<string, number>>("withdraw_summary", { p_today: c.today })), step: "default" }),

  /** 탈퇴 — 카카오 연결을 끊고(어드민 키가 있을 때) 계정과 모든 기록을 지운다. 되돌릴 수 없다 */
  "POST /api/withdraw": async (c) => {
    const fetcher = c.deps.fetcher ?? fetch;
    const kakaoId = await kakaoIdOf(c, fetcher);
    if (kakaoId && c.env.KAKAO_ADMIN_KEY) {
      const res = await fetcher("https://kapi.kakao.com/v1/user/unlink", {
        method: "POST",
        headers: { Authorization: `KakaoAK ${c.env.KAKAO_ADMIN_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ target_id_type: "user_id", target_id: kakaoId }).toString(),
      }).catch(() => null);
      // 이미 끊긴 연결 등으로 실패해도 계정 삭제는 계속한다 (기록을 지우는 것이 먼저)
      if (!res || !res.ok) console.error("kakao unlink", res?.status ?? "network");
    }
    await c.db.rpc("delete_my_account", {});
    return json({});
  },
} satisfies Record<string, Handler>);

/** 로그인한 사람의 카카오 회원 번호 — Supabase 계정에 붙은 카카오 연결 정보에서 */
async function kakaoIdOf(c: Ctx, fetcher: typeof fetch): Promise<string | null> {
  const res = await fetcher(`${c.env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: c.env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${c.user.token}` },
  }).catch(() => null);
  if (!res || !res.ok) return null;
  const u = (await res.json().catch(() => null)) as { identities?: { provider?: string; id?: string; identity_data?: { sub?: string } }[] } | null;
  const k = u?.identities?.find((x) => x.provider === "kakao");
  const id = k?.identity_data?.sub ?? k?.id ?? null;
  return id && /^\d+$/.test(id) ? id : null;
}

// ── 로그인 없이 여는 것: 약관 · 안내(점검) ─────────────────────────
/** 지금 진행 중인 점검의 끝나는 시각 (없거나 확인하지 못하면 null — 확인 실패로 서비스를 막지 않는다) */
async function maintenanceEnd(env: Env, fetcher: typeof fetch, now: number): Promise<string | null> {
  const at = encodeURIComponent(new Date(now).toISOString());
  const res = await fetcher(
    `${env.SUPABASE_URL}/rest/v1/notices?kind=eq.maintenance&starts_at=lte.${at}&ends_at=gt.${at}&select=ends_at&order=ends_at.desc&limit=1`,
    { headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY } },
  ).catch(() => null);
  const rows = res && res.ok ? ((await res.json().catch(() => [])) as { ends_at: string }[]) : [];
  return rows[0]?.ends_at ?? null;
}

/** 요청마다 묻지 않도록 30초 동안 기억한다 */
const MAINTENANCE_TTL = 30_000;
let maintenance: { at: number; on: boolean } | null = null;
export const resetMaintenanceCache = () => {
  maintenance = null;
};
async function underMaintenance(env: Env, fetcher: typeof fetch, now: number): Promise<boolean> {
  if (maintenance && now - maintenance.at >= 0 && now - maintenance.at < MAINTENANCE_TTL) return maintenance.on;
  const on = (await maintenanceEnd(env, fetcher, now)) !== null;
  maintenance = { at: now, on };
  return on;
}

/** 점검 중이면 { kind: "maintenance", endTime: "HH:MM"(한국 시간) } · 아니면 「없는 페이지」 안내 */
async function notice(env: Env, fetcher: typeof fetch, now: number): Promise<Response> {
  const until = await maintenanceEnd(env, fetcher, now);
  if (until) {
    const end = new Date(Date.parse(until) + 9 * 3_600_000).toISOString().slice(11, 16);
    return json({ kind: "maintenance", endTime: end });
  }
  return json({ kind: "not-found", endTime: null });
}

// ── 진입점 ────────────────────────────────────────────────────────
export async function handleApi(req: Request, env: Env, deps: Deps): Promise<Response> {
  const fetcher = deps.fetcher ?? fetch;
  const url = new URL(req.url);
  const today = kstToday(deps.now);
  if (url.pathname === "/api/health") return json({ ok: true, today });
  // 약관 · 안내는 로그인 전(시작 화면 약관 보기 · 점검 안내)에도 연다. 약관 본문은 화면 문구(content.json)에 있다
  if (req.method === "GET" && url.pathname === "/api/terms") return json({ doc: "terms" });
  if (req.method === "GET" && url.pathname === "/api/notice") return notice(env, fetcher, deps.now ?? Date.now());
  // 카카오 로그인 — 로그인 전이라 토큰 없이 연다
  if (req.method === "GET" && url.pathname === "/api/auth/kakao/start") return kakaoStart(req, env);
  if (req.method === "GET" && url.pathname === "/api/auth/kakao/callback") return kakaoCallback(req, env, fetcher);
  // 카카오 연결 끊기 알림 — 카카오 서버가 부른다 (앱 어드민 키로 확인)
  if ((req.method === "GET" || req.method === "POST") && url.pathname === "/api/kakao/unlinked") return kakaoUnlinked(req, env, fetcher);
  if (req.method === "GET" && url.pathname === "/api/auth/debug" && env.DEV_TOOLS === "1") return debugPage();

  const found = findRoute(req.method, url.pathname);
  if (!found) throw new HttpError(501, "not-implemented");
  // 점검 중에는 저장 · 조회를 멈추고 화면이 점검 안내를 열게 한다 (QA C-18)
  const down = underMaintenance(env, fetcher, deps.now ?? Date.now());
  const user = await requireUser(req, env.SUPABASE_URL, fetcher, deps.now);
  if (await down) throw new HttpError(503, "maintenance");
  return found.route({ req, env, user, db: makeDb(env, user.token, fetcher), today, url, deps, id: found.id });
}

/** 정확히 같은 경로가 먼저 · 없으면 :id 자리에 한 칸이 들어간 경로 */
function findRoute(method: string, path: string): { route: Handler; id: string } | null {
  const exact = routes[`${method} ${path}`];
  if (exact) return { route: exact, id: "" };
  const parts = path.split("/");
  for (const [key, route] of Object.entries(routes)) {
    const [m, pattern] = key.split(" ");
    if (m !== method || !pattern.includes(":id")) continue;
    const want = pattern.split("/");
    if (want.length !== parts.length) continue;
    let id = "";
    if (want.every((w, i) => (w === ":id" ? ((id = decodeURIComponent(parts[i])), parts[i] !== "") : w === parts[i]))) return { route, id };
  }
  return null;
}
