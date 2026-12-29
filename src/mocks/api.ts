import { http, HttpResponse, delay, type RequestHandler } from "msw";
import { TODAY, addDays, nextWeekStart, prevWeekStart, setWeekStartMode, weekDates, weekEnd, weekParts, weekStart, weekdayOf, monthOf, yearOf, WEEKDAYS } from "../lib/dates.ts";
import { allChecklists, allGoals, allSubs, goalOf, goalSummaries, goalTotalTally, subTotalTally, handledOf, weekBlocks, weekStrip, windowOf, type Flags } from "./data/world.ts";
import type { Weekday } from "../lib/dates.ts";
import { SAMPLE_GOALS, SIMILAR } from "./data/onboarding.ts";
import { db, flaky } from "./store.ts";
import { percent, rateOf, sumTally, type Rate } from "../lib/rate.ts";
import type { GoalN } from "../lib/goalColor.ts";
import type { Category } from "../lib/goalIcon.ts";

const ok = (body: unknown = {}) => HttpResponse.json(body as Record<string, unknown>);
const fail = (status = 500) => new HttpResponse(null, { status });
/** 첫 요청만 느리게 실패(낙관적 화면이 한 번 보이도록) → 이후는 성공 */
async function flakyOr(key: string, body: unknown = {}) {
  if (flaky(key)) {
    await delay(800);
    return fail();
  }
  await delay(120);
  return ok(body);
}

// ── 오늘 ─────────────────────────────────────────────────────
export type TodayOptions = { flags?: Flags; viewDate?: string; notStarted?: boolean };

export function todayApi(opts: TodayOptions = {}): RequestHandler[] {
  const flags = opts.flags ?? {};
  return [
    http.get("/api/today", ({ request }) => {
      const date = new URL(request.url).searchParams.get("date") ?? opts.viewDate ?? TODAY;
      const blocks = weekBlocks(date, flags).filter((b) => b.date === date);
      const items = [...blocks]
        .sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"))
        .map((b) => ({ id: b.id, item: b.item, goalId: b.goal, name: b.name, n: b.n, category: b.category, sampleId: b.sampleId, time: b.time, done: b.state === "done" }));
      const missed =
        date === TODAY
          ? // 주 첫날에는 지난주에 놓친 일도 함께 (flows F4 · D-01)
            [...(TODAY === weekStart(TODAY) ? weekBlocks(addDays(TODAY, -1), flags) : []), ...weekBlocks(date, flags)]
              .filter((b) => b.date < TODAY && b.state === "missed" && !handledOf(b))
              .map((b) => ({ id: b.id, item: b.item, goalId: b.goal, name: b.name, n: b.n, category: b.category, sampleId: b.sampleId, date: b.date, time: b.time, from: b.from, to: b.to }))
          : [];
      // 「시작 전」 시나리오 — 첫 배치일 앞에는 놓인 칸이 없으므로 요일 띠 · 목표별도 비어 있다 (rv-168)
      const before = !!opts.notStarted;
      const done = items.filter((i) => i.done).length;
      return ok({
        today: TODAY,
        date,
        weekDays: weekStrip(date, flags).map((w) => (before ? { ...w, planned: 0, done: 0, cells: [] } : w)),
        summary: { total: items.length, done, rate: percent(done, items.length) },
        items,
        missed,
        goals: goalSummaries(date, flags).map((g) => (before ? { ...g, done: 0, total: 0, rate: null } : g)),
        notStarted: opts.notStarted
          ? { firstDate: "2026-12-21", count: 5 }
          : db.firstDate && db.firstDate > TODAY
            ? { firstDate: db.firstDate, count: db.firstCount }
            : null,
      });
    }),
    http.post("/api/today/check", async ({ request }) => {
      const body = (await request.json()) as { date: string; item: string; done: boolean };
      const res = await flakyOr("check");
      if (res.ok) db.checks.set(`${body.date}:${body.item}`, body.done);
      return res;
    }),
    http.post("/api/today/missed", async ({ request }) => {
      const body = (await request.json()) as { date: string; item: string; id?: string; action: "done" | "move" | "next-week" | "undo"; target?: string };
      // 칸 id 가 오면 그 칸만 고른다 (실서버 p_block 과 같음)
      const handledKey = body.id ? `${body.date}:${body.item}:${body.id}` : `${body.date}:${body.item}`;
      const movedId = body.id ? `mv-${body.date}-${body.item}-${body.id}` : `mv-${body.date}-${body.item}`;
      if (body.action === "undo") {
        db.missedHandled.delete(handledKey);
        db.addedBlocks = db.addedBlocks.filter((b) => b.id !== movedId);
        return ok();
      }
      // 실서버(today_missed)와 같은 거절 — 기간 밖으로는 옮기지 않고, 다음 주 전에 끝나면 넘기지 않는다
      const w = windowOf(body.item);
      if (w && body.action === "move" && (!body.target || body.target < TODAY || body.target < w.from || body.target > w.to)) return fail(400);
      if (w && body.action === "next-week" && w.to < nextWeekStart(weekStart(TODAY))) return fail(400);
      const res = await flakyOr("move");
      if (res.ok) {
        db.missedHandled.set(handledKey, body.action === "done" ? "done" : body.action === "move" ? "moved" : "next-week");
        if (body.action === "move" && body.target) db.addedBlocks.push({ id: movedId, item: body.item, date: body.target, time: null, len: 1, state: "planned" });
      }
      return res;
    }),
  ];
}

// ── 주간 계획 ────────────────────────────────────────────────
const TRAY_BASE = [
  { id: "t1", item: "c7", name: "영어 뉴스 한 편 읽기", n: 1, category: "study", sampleId: "english", total: 3, placed: 1, carried: false },
  { id: "t2", item: "c8", name: "러닝 기록 남기기", n: 2, category: "health", sampleId: "running", total: 2, placed: 0, carried: true },
  { id: "t3", item: "c6", name: "독서 노트 쓰기", n: 3, category: "reading", sampleId: "reading", total: 3, placed: 0, carried: false },
];
/** `${주 첫날}|${트레이 id}` → 그 주에 놓은 횟수 (주마다 따로 센다) */
const trayPlaced = new Map<string, number>();

export type WeekPlanOptions = { mode: "default" | "fresh-week" | "auto-only"; week?: string };

export function weekPlanApi(opts: WeekPlanOptions): RequestHandler[] {
  // 기본 배치 수는 이번 주에만 있다 (다음 주 · 지난 주는 0 에서 시작)
  const placedOf = (ws: string, id: string): number => {
    const t = TRAY_BASE.find((x) => x.id === id);
    return trayPlaced.get(`${ws}|${id}`) ?? (opts.mode !== "fresh-week" && ws === weekStart(TODAY) ? (t?.placed ?? 0) : 0);
  };
  const trayFor = (ws: string) => {
    if (ws < weekStart(TODAY)) return []; // 지난 주에는 놓을 수 없다
    const nextWs = nextWeekStart(weekStart(TODAY));
    const base = opts.mode === "auto-only" || db.startedEmpty ? [] : TRAY_BASE.map((t) => ({ ...t, placed: placedOf(ws, t.id) }));
    // 배치를 취소해 트레이로 돌아온 항목 (기본 트레이에 없는 체크리스트)
    const extras = [...db.trayExtra.entries()]
      .filter(([k]) => k.startsWith(`${ws}|`) && !TRAY_BASE.some((t) => `${ws}|${t.item}` === k))
      .map(([k, n]) => {
        const item = k.split("|")[1];
        const c = allChecklists().find((x) => x.id === item)!;
        const g = goalOf(item);
        return { id: `tu-${item}`, item, name: c.name, n: g.n, category: g.category, sampleId: g.sampleId, total: n, placed: 0, carried: false };
      });
    // 지난주에서 다음 주 트레이로 넘긴 항목 (1회짜리 · 넘어옴 표시)
    const carried =
      ws === nextWs
        ? [...db.missedHandled.entries()]
            .filter(([, v]) => v === "next-week")
            .map(([k]) => {
              const [date, item] = k.split(":");
              const c = allChecklists().find((x) => x.id === item)!;
              const g = goalOf(item);
              return { id: `cy-${date}-${item}`, item, name: c.name, n: g.n, category: g.category, sampleId: g.sampleId, total: 1, placed: placedOf(ws, `cy-${date}-${item}`), carried: true };
            })
        : [];
    // 횟수만 정한 새 체크리스트는 트레이로 온다
    const counted = db.extraChecklists
      .filter((c) => c.days.length === 0 && ws >= weekStart(TODAY))
      .map((c) => {
        const g = goalOf(c.id);
        return { id: `tc-${c.id}`, item: c.id, name: c.name, n: g.n, category: g.category, sampleId: g.sampleId, total: c.count, placed: trayPlaced.get(`${ws}|tc-${c.id}`) ?? 0, carried: false };
      });
    const lastDay = weekEnd(ws);
    return [...base, ...extras, ...carried, ...counted]
      .filter((t) => t.placed < t.total)
      .map((t) => {
        const w = windowOf(t.item);
        const goal = allChecklists().some((c) => c.id === t.item) ? goalOf(t.item).id : undefined;
        return { ...t, goalId: goal, from: w?.from, to: w?.to };
      })
      .filter((t) => !db.removedItems.has(t.item) && (!t.goalId || !db.removedGoals.has(t.goalId)) && (!t.to || (t.to >= ws && t.to >= TODAY)) && (!t.from || t.from <= lastDay));
  };
  /** 실서버(week_place · week_move)와 같은 거절 — 지난 날 · 다른 주 · 기간 밖 */
  const allowed = (item: string, date: string) => {
    const w = windowOf(item);
    return date >= TODAY && (!w || (date >= w.from && date <= w.to));
  };
  return [
    // 주간 계획의 놓친 일 · 완료 취소는 오늘 화면과 같은 요청을 쓴다 (B-03 · B-14)
    ...todayApi().slice(1),
    http.get("/api/week-plan", ({ request }) => {
      const anyDate = new URL(request.url).searchParams.get("week") ?? opts.week ?? TODAY;
      const ws = weekStart(anyDate);
      const blocks = opts.mode === "fresh-week" ? [] : weekBlocks(anyDate);
      const tray = trayFor(ws);
      const days = weekDates(anyDate).map((date) => {
        const cells = blocks.filter((b) => b.date === date).map((b) => ({ goal: b.n, state: b.state }));
        return { date, weekday: weekdayOf(date), planned: cells.length, done: cells.filter((c) => c.state === "done").length, cells };
      });
      return ok({
        today: TODAY,
        weekStart: ws,
        days,
        blocks,
        tray,
        trayAll: db.startedEmpty ? 0 : TRAY_BASE.length,
        planConfirmed: db.confirmedWeeks.has(ws),
        mode: opts.mode,
        daysLeft: weekDates(anyDate).filter((d) => d >= TODAY).length,
        autoCount: blocks.filter((b) => b.auto).length,
        manualCount: blocks.filter((b) => !b.auto).length,
        summary: {
          total: blocks.length,
          done: blocks.filter((b) => b.state === "done").length,
          missed: blocks.filter((b) => b.state === "missed").length,
          goals: goalSummaries(anyDate),
        },
      });
    }),
    http.post("/api/week-plan/place", async ({ request }) => {
      const body = (await request.json()) as { tray: string; item: string; dates: string[]; time: string | null; week?: string };
      if (!body.dates.length || body.dates.some((d) => !allowed(body.item, d))) return fail(400);
      const res = await flakyOr("place");
      const ids: string[] = [];
      if (res.ok) {
        const ws = weekStart(body.week ?? body.dates[0]);
        for (const date of body.dates) {
          // 시간을 안 고르면 시간 미정 그대로
          const slot = body.time ?? null;
          const id = `n-${date}-${body.item}-${db.addedBlocks.length}`;
          ids.push(id);
          db.addedBlocks.push({ id, item: body.item, date, time: slot, len: 1, state: "planned" });
        }
        if (body.tray.startsWith("tu-")) {
          const k = `${ws}|${body.item}`;
          const left = (db.trayExtra.get(k) ?? 0) - body.dates.length;
          if (left > 0) db.trayExtra.set(k, left);
          else db.trayExtra.delete(k);
        } else trayPlaced.set(`${ws}|${body.tray}`, placedOf(ws, body.tray) + body.dates.length);
        return ok({ ids });
      }
      return res;
    }),
    http.post("/api/week-plan/move", async ({ request }) => {
      const body = (await request.json()) as { block: string; date: string; time?: string | null; undo?: boolean };
      await delay(120);
      const week = weekBlocks(body.date);
      const cur = week.find((b) => b.id === body.block);
      if (!cur) return fail(400);
      if (!body.undo && (cur.date < TODAY || cur.state !== "planned" || body.date < TODAY || (body.date !== cur.date && !allowed(cur.item, body.date)))) return fail(400);
      db.movedBlocks.set(body.block, body.date);
      if (body.time !== undefined) db.movedTimes.set(body.block, body.time);
      return ok();
    }),
    http.post("/api/week-plan/unplace", async ({ request }) => {
      const body = (await request.json()) as { block: string; item: string; week: string; tray?: string; undo?: boolean };
      await delay(120);
      const cur = weekBlocks(body.week).find((b) => b.id === body.block);
      if (!body.undo && (!cur || cur.date < TODAY || cur.state !== "planned")) return fail(400);
      // 이 블록이 돌아갈 트레이 칸 — 기본 트레이 · 횟수만 정한 새 체크리스트 · (없으면) 배치 취소로 돌아온 항목
      const tid =
        body.tray ??
        (opts.mode === "auto-only" ? undefined : TRAY_BASE.find((t) => t.item === body.item)?.id) ??
        (db.extraChecklists.some((c) => c.id === body.item && c.days.length === 0) ? `tc-${body.item}` : undefined);
      const key = `${body.week}|${body.item}`;
      const delta = body.undo ? 1 : -1; // 블록을 되살리면 트레이 배치 수가 늘고, 취소하면 줄어든다
      if (body.undo) db.removedBlocks.delete(body.block);
      else db.removedBlocks.add(body.block);
      if (tid && !tid.startsWith("tu-")) trayPlaced.set(`${body.week}|${tid}`, Math.max(0, placedOf(body.week, tid) + delta));
      else {
        const left = (db.trayExtra.get(key) ?? 0) - delta;
        if (left > 0) db.trayExtra.set(key, left);
        else db.trayExtra.delete(key);
      }
      return ok();
    }),
    http.post("/api/week-plan/confirm", async ({ request }) => {
      const body = (await request.json()) as { week: string };
      await delay(120);
      db.confirmedWeeks.add(weekStart(body.week));
      return ok();
    }),
  ];
}

// ── 목표 ─────────────────────────────────────────────────────
// 목표 목록 % = 이번 주(today 목표별과 같은 값) · 목표 상세 큰 링 · 세부목표 % = 전체 기간 누적 (design-rules 7-1) — 모두 lib/rate.ts 와 world.ts 의 같은 블록 기록에서 나온다
// 목록 % 는 오늘 화면 「이번 주 목표별」과 같은 기록(놓친 일이 없는 기본 세계)에서 나온다 — 같은 기간은 같은 숫자 (wk-32). 예정 0 이면 null(없음)
const goalRate = (id: string): Rate => goalSummaries(TODAY, { missed: false }).find((g) => g.id === id)?.rate ?? null;
const subRate = (sub: { id: string; start: string; end: string }) => rateOf(subTotalTally(sub));
const goalsNow = () => {
  // 목표가 하나도 없는 상태에서 시작했으면 기본 샘플 목표는 보이지 않는다 — 방금 만든 목표만 (wk-56)
  const mine = allGoals()
    .filter((g) => !db.removedGoals.has(g.id) && !(db.startedEmpty && !db.addedGoals.some((a) => a.id === g.id)))
    .map((g) => ({ ...g, rate: goalRate(g.id) }));
  // 지난 목표를 다시 시작한 목표는 목록 맨 위에 둔다 (F8 4단계)
  return [...mine.filter((g) => g.id.startsWith("gr")).reverse(), ...mine.filter((g) => !g.id.startsWith("gr"))];
};

// ── 거절 규칙 (실서버 goal_update · sub_goal_* · checklist_* 와 같게) ──
const badName = (v: unknown) => typeof v !== "string" || !v.trim() || [...v].length > 60;
const patch = (id: string, v: Record<string, unknown>) => db.edits.set(id, { ...db.edits.get(id), ...v });
/** 세부목표 기간이 바뀌면 체크리스트 기간을 그 안으로 줄인다 (겹치지 않으면 세부목표를 따른다) */
function fitChecklists(subId: string) {
  const s = allSubs().find((x) => x.id === subId)!;
  for (const c of allChecklists().filter((x) => x.sub === subId)) {
    if (!c.start || !c.end) continue;
    const from = c.start > s.start ? c.start : s.start;
    const to = c.end < s.end ? c.end : s.end;
    patch(c.id, from <= to ? { start: from, end: to } : { start: null, end: null });
  }
}
/** 체크리스트 기간 — 없거나 세부목표와 같으면 비워 둔다(세부목표를 따름) · 밖이면 null 이 아니라 undefined(거절) */
function checklistPeriod(subId: string, start?: string | null, end?: string | null): { start: string | null; end: string | null } | undefined {
  const s = allSubs().find((x) => x.id === subId);
  if (!start || !end || !s || (start === s.start && end === s.end)) return { start: null, end: null };
  if (end < start || start < s.start || end > s.end) return undefined;
  return { start, end };
}

/** blank: 상세가 세부목표 없음인 목표 id — 목록 쪽도 그 목표의 달성률을 비운 값으로 맞춘다 (rv-51) */
export function goalListApi(opts: { empty?: boolean; blank?: string } = {}): RequestHandler[] {
  return [
    http.get("/api/goals", () => {
      if (opts.empty) db.startedEmpty = true;
      const list = opts.empty ? goalsNow().filter((g) => db.addedGoals.some((a) => a.id === g.id)) : goalsNow();
      return ok(opts.blank ? list.map((g) => (g.id === opts.blank ? { ...g, rate: null } : g)) : list);
    }),
    http.post("/api/goals", async ({ request }) => {
      const body = (await request.json()) as { name: string; n: GoalN; category?: Category; start: string | null; end: string | null };
      // 기간 · 분야 없이는 저장하지 않는다 (화면도 막지만 서버도 한 번 더)
      if (badName(body.name) || !body.start || !body.end || !body.category || body.end < body.start || body.end < TODAY) return fail(400);
      const id = `gn${db.addedGoals.length}`;
      const res = await flakyOr("goal-save", { id });
      if (res.ok) {
        // 직접 만든 목표는 사용자가 고른 분야를 저장한다 — 아이콘은 분야에서 정해진다 (sampleId 없음)
        db.addedGoals.push({ id, n: body.n, category: body.category, name: body.name, start: body.start, end: body.end });
      }
      return res;
    }),
    http.put("/api/goals/:id", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; n: GoalN; category?: Category; start: string | null; end: string | null };
      const before = allGoals().find((x) => x.id === String(params.id));
      if (db.removedGoals.has(String(params.id))) return fail(404);
      if (badName(body.name) || (before && body.end && body.end !== before.end && body.end < TODAY)) return fail(400);
      const res = await flakyOr("goal-save");
      if (res.ok) {
        // 분야를 바꾸면 sampleId 를 지운다 — 되돌려도 복구하지 않는다 (flows 「목표 분야 · 아이콘 규칙」)
        const cur = allGoals().find((x) => x.id === String(params.id));
        const changed = !!body.category && body.category !== (cur?.category ?? "other");
        db.edits.set(String(params.id), { name: body.name, n: body.n, ...(body.category ? { category: body.category } : {}), ...(changed ? { sampleId: null } : {}), ...(body.start && body.end ? { start: body.start, end: body.end } : {}) });
        // 목표 기간 끝에 맞춰 둔 세부목표는 함께 늘고 줄며, 안쪽에 둔 것은 넘치는 만큼만 줄인다
        if (before && body.start && body.end && (body.start !== before.start || body.end !== before.end)) {
          for (const sub of allSubs().filter((x) => x.goal === before.id)) {
            let from = sub.start === before.start || sub.start < body.start ? body.start : sub.start;
            let to = sub.end === before.end || sub.end > body.end ? body.end : sub.end;
            if (from > to) [from, to] = [body.start, body.end];
            patch(sub.id, { start: from, end: to });
            fitChecklists(sub.id);
          }
        }
      }
      return res;
    }),
    http.delete("/api/goals/:id", async ({ params }) => {
      // 이미 지운 목표를 또 지우면 실서버처럼 404
      if (db.removedGoals.has(String(params.id))) return fail(404);
      const res = await flakyOr("goal-delete");
      if (res.ok) db.removedGoals.add(String(params.id));
      return res;
    }),
  ];
}

const subsOf = (goal: string, onlyNew = false) =>
  allSubs()
    .filter((s) => s.goal === goal && !db.removedItems.has(s.id) && (!onlyNew || db.extraSubs.some((x) => x.id === s.id)))
    .map((s) => ({
      id: s.id,
      name: s.name,
      start: s.start,
      end: s.end,
      rate: subRate(s),
      checklists: allChecklists()
        .filter((c) => c.sub === s.id && !db.removedItems.has(c.id))
        .map((c) => ({ id: c.id, name: c.name, days: c.days, count: c.count, start: c.start ?? s.start, end: c.end ?? s.end })),
    }));

export function goalDetailApi(opts: { empty?: boolean } = {}): RequestHandler[] {
  return [
    http.get("/api/goals/:id", ({ params }) => {
      if (db.removedGoals.has(String(params.id))) return fail(404);
      const g = goalsNow().find((x) => x.id === params.id) ?? goalsNow()[0];
      // 세부목표 없음 시나리오에서도 사용자가 새로 만든 세부목표는 보인다
      const full = allGoals().find((x) => x.id === g.id);
      const total = full && !opts.empty ? rateOf(goalTotalTally(full)) : null;
      const subGoals = subsOf(g.id, !!opts.empty);
      // 삭제 확인이 보여 줄 하위 항목 수 — 상세 화면에 보이는 세부목표 · 체크리스트와 같은 데이터에서 센다
      const counts = {
        sub: subGoals.length,
        check: subGoals.reduce((n, s) => n + s.checklists.length, 0),
        log: full && !opts.empty ? goalTotalTally(full).done : 0,
      };
      return ok({ goal: { ...g, rate: total }, subGoals, counts });
    }),
    http.post("/api/goals/:id/sub-goals", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; start: string | null; end: string | null };
      const goal = allGoals().find((x) => x.id === params.id);
      if (badName(body.name) || (goal && ((body.start && body.start < goal.start) || (body.end && body.end > goal.end)))) return fail(400);
      const res = await flakyOr("form-save");
      if (res.ok) {
        const g = goal;
        db.extraSubs.push({ id: `sx${db.extraSubs.length}`, goal: String(params.id), name: body.name, start: body.start ?? g?.start ?? TODAY, end: body.end ?? g?.end ?? TODAY });
      }
      return res;
    }),
    http.post("/api/sub-goals/:id/checklists", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; repeat: "days" | "count"; days: Weekday[]; count: number; start?: string | null; end?: string | null };
      const period = checklistPeriod(String(params.id), body.start, body.end);
      if (badName(body.name) || !period) return fail(400);
      const res = await flakyOr("form-save");
      if (res.ok) {
        const sub = allSubs().find((x) => x.id === params.id);
        db.extraChecklists.push({
          id: `cx${db.extraChecklists.length}`,
          goal: sub?.goal ?? "g1",
          sub: String(params.id),
          name: body.name,
          days: body.repeat === "days" ? body.days : [],
          count: body.repeat === "days" ? body.days.length : body.count,
          from: TODAY,
          ...period,
        });
      }
      return res;
    }),
    http.put("/api/sub-goals/:id", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; start: string | null; end: string | null };
      const sub = allSubs().find((x) => x.id === params.id);
      const goal = allGoals().find((x) => x.id === sub?.goal);
      const moved = !!sub && !!body.start && !!body.end && (body.start !== sub.start || body.end !== sub.end);
      if (badName(body.name) || (moved && goal && (body.start! < goal.start || body.end! > goal.end))) return fail(400);
      const res = await flakyOr("form-save");
      if (res.ok) {
        db.edits.set(String(params.id), { name: body.name, ...(body.start && body.end ? { start: body.start, end: body.end } : {}) });
        if (moved) fitChecklists(String(params.id));
      }
      return res;
    }),
    http.put("/api/checklists/:id", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; repeat: "days" | "count"; days: Weekday[]; count: number; start?: string | null; end?: string | null };
      const sent = !!body.start && !!body.end;
      const period = checklistPeriod(allChecklists().find((x) => x.id === params.id)?.sub ?? "", body.start, body.end);
      if (badName(body.name) || !period) return fail(400);
      const res = await flakyOr("form-save");
      if (res.ok) patch(String(params.id), { name: body.name, days: body.repeat === "days" ? body.days : [], count: body.repeat === "days" ? body.days.length : body.count, ...(sent ? period : {}) });
      return res;
    }),
    http.delete("/api/items/:id", async ({ params }) => {
      const res = await flakyOr("item-delete");
      if (res.ok) {
        const id = String(params.id);
        db.removedItems.add(id);
        // 세부목표를 지우면 그 아래 체크리스트도 함께 지워진다
        const kids = allChecklists().filter((c) => c.sub === id).map((c) => c.id);
        kids.forEach((k) => db.removedItems.add(k));
        if (kids.length) db.removedWith.set(id, kids);
      }
      return res;
    }),
    // 삭제 되돌리기 (wk-30)
    http.post("/api/items/:id/restore", async ({ params }) => {
      await delay(120);
      const id = String(params.id);
      db.removedItems.delete(id);
      (db.removedWith.get(id) ?? []).forEach((k) => db.removedItems.delete(k));
      db.removedWith.delete(id);
      return ok();
    }),
  ];
}

// ── 월간 · 돌아보기 ──────────────────────────────────────────
export function monthApi(opts: { empty?: boolean } = {}): RequestHandler[] {
  return [
    http.get("/api/month", ({ request }) => {
      const month = new URL(request.url).searchParams.get("month") ?? TODAY.slice(0, 7);
      const first = `${month}-01`;
      const days: Record<string, { cells: { goal: number; state: string }[]; rate: Rate; items: { name: string; n: number; category: Category; sampleId?: string | null; done: boolean; time: string | null }[] }> = {};
      if (!opts.empty) {
        for (let i = -7; i < 40; i++) {
          const d = addDays(first, i);
          if (d.slice(0, 7) !== month && Math.abs(i) > 7 && i > 31) continue;
          const bs = weekBlocks(d).filter((b) => b.date === d);
          const done = bs.filter((b) => b.state === "done").length;
          days[d] = {
            cells: bs.map((b) => ({ goal: b.n, state: b.state })),
            rate: percent(done, bs.length),
            items: [...bs].sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99")).map((b) => ({ name: b.name, n: b.n, category: b.category, sampleId: b.sampleId, done: b.state === "done", time: b.time })),
          };
        }
      }
      return ok({ today: TODAY, month, days, empty: !!opts.empty, year: yearOf(first), monthNo: monthOf(first) });
    }),
  ];
}

const isWeekend = () => ["sat", "sun"].includes(weekdayOf(TODAY));

// ── 돌아보기: 기록 주 색인 + 8주씩 페이지 (design-rules 23) ──────────
type ReviewMode = "real" | "long" | "gap";
/** auto = 요청 때 정한다: 직전 돌아보기가 쉬었던 주(gap)였으면 gap, 돌아보기를 거치지 않고 기본 주 id 로 직접 열었어도 gap, 그 밖에는 real (주 고르기 default ?week= 변형) */
type ModeOpt = ReviewMode | "auto";
let lastReviewMode: ReviewMode | null = null;
function resolveMode(m: ModeOpt | undefined): ReviewMode {
  if (m && m !== "auto") return m;
  if (m !== "auto") return "real";
  if (lastReviewMode) return lastReviewMode;
  const w = new URLSearchParams(location.search).get("week");
  return w && weekStart(w) === maxWeekStart() ? "gap" : "real";
}
type WeekRow = { start: string; end: string; kind: "this" | "last" | "other"; total: number; done: number; rate: Rate; baseEmpty: boolean };
const REAL_FIRST = "2026-11-23"; // 모의 목표의 첫 기록 주
const LONG_WEEKS = 112; // long-history: 기본 주부터 112주 — 세 해(2024 · 2025 · 2026)에 걸친 기록 (연도 · 월 경계 포함)
const GAP_REST = 50; // gap-week: 기본 주 앞 50주(= 지난해 12월 4주)까지 쉬었다 — 기본 주가 든 해에는 다른 기록이 없다
const GAP_WEEKS = GAP_REST + 8; // 기록은 그 앞 9주(지난해)에 있다
const daysDiff = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000);
const hashOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const maxWeekStart = () => (isWeekend() ? weekStart(TODAY) : prevWeekStart(weekStart(TODAY)));
const kindOf = (s: string): WeekRow["kind"] => (s === weekStart(TODAY) ? "this" : s === prevWeekStart(weekStart(TODAY)) ? "last" : "other");

/** 실제 기록이 없는 오래된 주는 가장 가까운 실제 주(12/7 주)의 모양을 옮겨 만든다 — 주마다 완료 · 놓침을 다르게 */
function synthBlocks(ws: string, mode: ReviewMode): ReturnType<typeof weekBlocks> {
  const idx = Math.round(daysDiff(maxWeekStart(), ws) / 7);
  // long-history 는 4주에 한 번 정도 예정 0 인 주를 섞는다 (첫 8줄 안에도 하나)
  if (mode === "long" && (idx === 5 || idx % 9 === 4)) return [];
  const src = weekBlocks("2026-12-07");
  const delta = daysDiff(ws, "2026-12-07");
  return src.map((b, i) => ({ ...b, id: `${b.id}@${ws}`, date: addDays(b.date, delta), state: hashOf(`${ws}:${i}`) % 7 < hashOf(ws) % 8 ? ("missed" as const) : ("done" as const) }));
}
function blocksForWeek(ws: string, mode: ReviewMode) {
  if (mode === "long") return ws >= REAL_FIRST ? weekBlocks(ws) : synthBlocks(ws, mode);
  if (mode === "gap") return Math.round(daysDiff(maxWeekStart(), ws) / 7) < GAP_REST ? [] : synthBlocks(ws, mode);
  // 기본 기록 이전 주(주 고르기에서 여러 해 기록을 고른 뒤 돌아보기가 그 주를 열 때)는 같은 모양으로 만들어 보여 준다
  return ws >= REAL_FIRST ? weekBlocks(ws) : synthBlocks(ws, mode);
}
/** 볼 수 있는 가장 최근 주부터 첫 기록 주까지 (최신 → 과거). 기록이 하나도 없으면 [] */
function weekIndex(mode: ReviewMode): WeekRow[] {
  const max = maxWeekStart();
  const earliestGoal = allGoals().reduce((m, g) => (g.start < m ? g.start : m), "9999-12-31");
  let first = mode === "long" ? addDays(max, -7 * (LONG_WEEKS - 1)) : mode === "gap" ? addDays(max, -7 * GAP_WEEKS) : weekStart(earliestGoal > max ? max : earliestGoal);
  if (first > max) first = max;
  const rows: WeekRow[] = [];
  for (let s = max; s >= first; s = prevWeekStart(s)) {
    const bs = blocksForWeek(s, mode);
    const done = bs.filter((b) => b.state === "done").length;
    rows.push({ start: s, end: weekEnd(s), kind: kindOf(s), total: bs.length, done, rate: percent(done, bs.length), baseEmpty: s === max && bs.length === 0 });
  }
  // 첫 기록 이전 주는 만들지 않는다
  while (rows.length && rows[rows.length - 1].total === 0) rows.pop();
  if (!rows.length) return [];
  // 기본 주가 비어 있어도 목록 맨 위에는 있다 (쉬었던 주 예외 · pc-68)
  if (rows[0].start !== max) rows.unshift({ start: max, end: weekEnd(max), kind: kindOf(max), total: 0, done: 0, rate: null, baseEmpty: true });
  else rows[0].baseEmpty = rows[0].total === 0;
  return rows;
}

export function reviewApi(opts: { empty?: boolean; planned?: "placed" | "confirmed"; mode?: ModeOpt } = {}): RequestHandler[] {
  return [
    http.get("/api/review", ({ request }) => {
      const mode = resolveMode(opts.mode);
      if (opts.mode !== "auto" && (mode === "gap" || mode === "real")) lastReviewMode = mode;
      const index = weekIndex(mode);
      const max = maxWeekStart();
      const anyDate = new URL(request.url).searchParams.get("week") ?? max;
      const ws = weekStart(anyDate);
      const blocks = blocksForWeek(ws, mode);
      const done = blocks.filter((b) => b.state === "done").length;
      // 요일별 달성률 7칸 — 같은 주 블록에서 계산 (돌아보기 숫자 · 주간 계획 숫자와 한 출처)
      const bars = weekDates(ws).map((date) => {
        const bs = blocks.filter((b) => b.date === date);
        const dn = bs.filter((b) => b.state === "done").length;
        return { date, weekday: weekdayOf(date), rate: percent(dn, bs.length), done: dn, total: bs.length, cells: bs.map((b) => ({ goal: b.n, state: b.state })) };
      });
      const goals = allGoals().filter((g) => !db.removedGoals.has(g.id)).map((g) => {
        const mine = blocks.filter((b) => b.goal === g.id);
        const dn = mine.filter((b) => b.state === "done").length;
        return { id: g.id, n: g.n, category: g.category, sampleId: g.sampleId, name: g.name, done: dn, total: mine.length, rate: percent(dn, mine.length) };
      });
      // [‹][›] — 기록 없는 주(예정 0)는 건너뛴다. 기본 주는 기록이 없어도 [›]의 끝이다
      const records = index.filter((r) => r.total > 0);
      const prev = [...records].find((r) => r.start < ws)?.start ?? null;
      const next = [...index].reverse().find((r) => r.start > ws && (r.total > 0 || r.start === max))?.start ?? null;
      const noRecord = opts.empty || index.length === 0;
      return ok({
        empty: !!noRecord,
        today: TODAY,
        week: { start: ws, end: weekEnd(ws), isCurrent: ws === weekStart(TODAY), kind: kindOf(ws) },
        meter: { total: blocks.length, done, rate: percent(done, blocks.length) },
        bars,
        goals,
        nav: { prev, next },
        gap: !noRecord && blocks.length === 0,
        missedItems: blocks
          .filter((b) => b.state === "missed")
          .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "99:99").localeCompare(b.time ?? "99:99"))
          .map((b) => ({ date: b.date, name: b.name, n: b.n, category: b.category, sampleId: b.sampleId, time: b.time })),
        lastRecord: records[0]?.start ?? null,
        autoOnly: 0,
        planned: opts.planned ? { kind: opts.planned, week: isWeekend() ? "next" : "this", count: opts.planned === "placed" ? 5 : 0 } : null,
      });
    }),
  ];
}

// ── 돌아볼 주 고르기 (풀 페이지 · 월 카드 격자) — 연도 목록 + 연도 단위 불러오기 (design-rules 24.4) ──
type PickerCell = { start: string; end: string; week: number; kind: "recorded" | "none" | "base" | "locked"; rate: Rate; thisWeek: boolean };
type PickerMonth = { key: string; year: number; month: number; lastWeek: number; average: Rate; cells: PickerCell[] };
const monthKeyOf = (start: string) => addDays(start, 3).slice(0, 7);

/** 고를 수 있는 주 · 고를 수 없는 주(기록 없음 · 진행 중)를 최신 → 과거 순으로 — 앞으로 올 주는 만들지 않는다 */
function pickerCells(mode: ReviewMode): PickerCell[] {
  const index = weekIndex(mode);
  if (!index.length) return [];
  const max = maxWeekStart();
  const thisWs = weekStart(TODAY);
  const inProgress = !isWeekend();
  const byStart = new Map(index.map((r) => [r.start, r]));
  const earliest = index[index.length - 1].start;
  // 첫 기록 주가 든 달의 앞쪽 주까지 칸을 만든다 (기록 없는 주 = 점선)
  const floorKey = monthKeyOf(earliest);
  const out: PickerCell[] = [];
  let s = inProgress ? thisWs : max;
  while (true) {
    const row = byStart.get(s);
    const weekNo = weekParts(s).week;
    const base = { start: s, end: weekEnd(s), week: weekNo, thisWeek: !inProgress && s === thisWs };
    if (inProgress && s === thisWs) out.push({ ...base, kind: "locked", rate: null });
    else if (row && row.total > 0) out.push({ ...base, kind: "recorded", rate: row.rate });
    else if (s === max) out.push({ ...base, kind: "base", rate: null });
    else out.push({ ...base, kind: "none", rate: null });
    if (s <= earliest && monthKeyOf(prevWeekStart(s)) !== floorKey) break;
    s = prevWeekStart(s);
  }
  return out;
}

function pickerMonths(cells: PickerCell[], year: number, mode: ReviewMode): PickerMonth[] {
  const index = weekIndex(mode);
  const groups = new Map<string, PickerCell[]>();
  for (const c of cells) {
    const key = monthKeyOf(c.start);
    if (Number(key.slice(0, 4)) !== year) continue;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  return [...groups.entries()].filter(([, list]) => list.some((c) => c.kind !== "none")).map(([key, list]) => {
    const asc = [...list].sort((a, b) => (a.start < b.start ? -1 : 1));
    // 월 평균 = 끝난(고를 수 있는) 주만 · 같은 집계 식 (완료 합 ÷ 예정 합)
    const done = asc.filter((c) => c.kind === "recorded").map((c) => {
      const row = index.find((r) => r.start === c.start);
      return { done: row?.done ?? 0, total: row?.total ?? 0 };
    });
    const sum = done.reduce((a, x) => ({ done: a.done + x.done, total: a.total + x.total }), { done: 0, total: 0 });
    return { key, year, month: Number(key.slice(5, 7)), lastWeek: asc[asc.length - 1].week, average: percent(sum.done, sum.total), cells: asc };
  });
}
export function weekPickerApi(opts: { mode?: ModeOpt; /** 연도 기록 불러오기는 영원히 끝나지 않는다 */ yearsNever?: boolean; monthsNever?: boolean; /** 처음 불러오는 연도는 한 번 실패한다 */ failFirst?: boolean; } = {}): RequestHandler[] {
  return [
    http.get("/api/week-picker/years", async () => {
      if (opts.yearsNever) await delay("infinite");
      const mode = resolveMode(opts.mode);
      const cells = pickerCells(mode);
      // 연도 탭은 볼 것이 있는 달(칸이 전부 점선이 아닌 달)이 있는 해만
      const shown = new Set(cells.filter((c) => c.kind !== "none").map((c) => monthKeyOf(c.start)));
      const years = [...new Set(cells.filter((c) => shown.has(monthKeyOf(c.start))).map((c) => Number(monthKeyOf(c.start).slice(0, 4))))].sort((a, b) => b - a);
      const max = maxWeekStart();
      return ok({ today: TODAY, years, defaultWeek: { start: max, kind: kindOf(max) }, inProgress: !isWeekend() && cells.length > 0 });
    }),
    http.get("/api/week-picker/months", async ({ request }) => {
      const year = Number(new URL(request.url).searchParams.get("year"));
      const mode = resolveMode(opts.mode);
      if (opts.monthsNever) await delay("infinite");
      const newest = Number(monthKeyOf(maxWeekStart()).slice(0, 4));
      // 처음 여는 이전 연도의 첫 불러오기는 실패하고 [다시 시도]에서 성공한다 (F6 1i)
      if (opts.failFirst ? flaky("week-picker-first") : year < newest && flaky(`week-picker-year-${year}`)) {
        await delay(400);
        return fail();
      }
      await delay(250);
      const months = pickerMonths(pickerCells(mode), year, mode);
      return ok({ year, months });
    }),
  ];
}

// ── 지난 목표 ────────────────────────────────────────────────
// 지난 목표 — 체크리스트별 최종 기록(예정 · 완료)이 유일한 출처이고, 목표의 최종 달성률은 그 합계로 계산한다 (design-rules 7-1)
type PastRec = { name: string; total: number; done: number };
const PAST_BASE = [
  { id: "p1", n: 1 as const, category: "study" as const, sampleId: "english", name: "토익 점수 올리기", start: "2026-08-03", end: "2026-11-15" },
  { id: "p2", n: 2 as const, category: "health" as const, sampleId: "running", name: "5km 완주하기", start: "2026-07-06", end: "2026-10-04" },
  { id: "p3", n: 3 as const, category: "reading" as const, sampleId: "reading", name: "소설 열 권 읽기", start: "2026-06-01", end: "2026-09-27" },
];
const PAST_RECORDS: Record<string, { name: string; checks: PastRec[] }[]> = {
  p1: [{ name: "기본 단어 정리", checks: [{ name: "단어장 30개 보기", total: 40, done: 35 }, { name: "모의고사 풀기", total: 20, done: 18 }] }, { name: "듣기 감각 올리기", checks: [{ name: "영어 방송 듣기", total: 40, done: 35 }] }],
  p2: [{ name: "꾸준히 달리기", checks: [{ name: "러닝 30분", total: 40, done: 26 }, { name: "주말 장거리 달리기", total: 20, done: 12 }] }, { name: "몸 풀기 습관", checks: [{ name: "스트레칭 10분", total: 40, done: 26 }] }],
  p3: [{ name: "매일 읽기", checks: [{ name: "책 30쪽 읽기", total: 40, done: 37 }, { name: "독서 모임 준비", total: 20, done: 18 }] }, { name: "기록 남기기", checks: [{ name: "독서 노트 쓰기", total: 40, done: 36 }] }],
};
const pastTally = (id: string) => sumTally((PAST_RECORDS[id] ?? PAST_RECORDS.p1).flatMap((s) => s.checks));
const PAST = PAST_BASE.map((g) => ({ ...g, rate: rateOf(pastTally(g.id)) }));
export function pastGoalsApi(opts: { empty?: boolean; selected?: string } = {}): RequestHandler[] {
  return [
    http.get("/api/past-goals", () => ok({ items: opts.empty ? [] : PAST.filter((p) => !db.removedGoals.has(p.id)), selected: opts.selected ?? null })),
    http.get("/api/past-goals/:id", ({ params }) => {
      if (db.removedGoals.has(String(params.id))) return fail(404);
      const g = PAST.find((p) => p.id === params.id) ?? PAST[0];
      const shape = PAST_RECORDS[g.id] ?? PAST_RECORDS.p1;
      const t = pastTally(g.id);
      return ok({
        goal: g,
        subGoals: shape.map((s, i) => ({ id: `ps${i + 1}`, name: s.name, checklists: s.checks.map((c, k) => ({ id: `pc${i + 1}-${k + 1}`, name: c.name, total: c.total, done: c.done })) })),
        counts: { sub: shape.length, check: shape.reduce((n, s) => n + s.checks.length, 0), log: t.done },
      });
    }),
    http.post("/api/past-goals/:id/restart", async ({ request, params }) => {
      const body = (await request.json()) as { name: string; start: string; end: string };
      if ([...(body.name ?? "")].length > 60) return fail(400);
      const res = await flakyOr("restart");
      if (res.ok) {
        const g = PAST.find((p) => p.id === params.id) ?? PAST[0];
        const id = `gr${db.addedGoals.length}`;
        db.addedGoals.push({ id, n: g.n, category: g.category, sampleId: g.sampleId, name: body.name || g.name, start: body.start, end: body.end });
        // 지난 목표의 세부목표 · 체크리스트를 그대로 가져온다 (시트 안내 · F8 4단계) — 반복은 지난 기록의 주당 횟수로 (wk-50)
        const weeks = Math.max(1, Math.round((Date.parse(g.end) - Date.parse(g.start)) / (7 * 24 * 3600 * 1000)));
        for (const sub of PAST_RECORDS[g.id] ?? []) {
          const sid = `sx${db.extraSubs.length}`;
          db.extraSubs.push({ id: sid, goal: id, name: sub.name, start: body.start, end: body.end });
          for (const c of sub.checks) {
            const count = Math.min(7, Math.max(1, Math.round(c.total / weeks)));
            db.extraChecklists.push({ id: `cx${db.extraChecklists.length}`, goal: id, sub: sid, name: c.name, days: [], count, from: body.start });
          }
        }
        return ok({ id });
      }
      return res;
    }),
    http.delete("/api/past-goals/:id", async ({ params }) => {
      if (db.removedGoals.has(String(params.id))) return fail(404);
      const res = await flakyOr("past-delete");
      if (res.ok) db.removedGoals.add(String(params.id));
      return res;
    }),
  ];
}

// ── 내 정보 · 탈퇴 · 약관 · 안내 ─────────────────────────────
export function settingsApi(): RequestHandler[] {
  return [
    http.get("/api/me", () => ok({ name: "차곡이", weekStart: db.weekStart })),
    http.put("/api/me/week-start", async ({ request }) => {
      const body = (await request.json()) as { weekStart: "mon" | "sun" };
      const res = await flakyOr("week-start");
      if (res.ok) {
        db.weekStart = body.weekStart;
        setWeekStartMode(body.weekStart);
      }
      return res;
    }),
    http.post("/api/auth/logout", async () => {
      await delay(120);
      return ok();
    }),
  ];
}

const SUMMARY = { goals: 3, past: 3, subs: 6, checklists: 6, placements: 128, records: 94 };
export function withdrawApi(opts: { step?: "default" | "confirm" | "submitting" | "withdraw-error" | "done" } = {}): RequestHandler[] {
  const step = opts.step ?? "default";
  return [
    http.get("/api/withdraw/summary", () => ok({ ...SUMMARY, step })),
    http.post("/api/withdraw", async () => {
      if (step === "submitting") {
        await delay("infinite");
        return ok();
      }
      await delay(700);
      return step === "withdraw-error" && flaky("withdraw") ? fail() : ok();
    }),
  ];
}

export function termsApi(opts: { doc?: "terms" | "privacy" } = {}): RequestHandler[] {
  return [http.get("/api/terms", () => ok({ doc: opts.doc ?? "terms" }))];
}

export function noticeApi(kind: "not-found" | "session-expired" | "maintenance"): RequestHandler[] {
  return [http.get("/api/notice", () => ok({ kind, endTime: kind === "maintenance" ? "03:00" : null }))];
}

// ── 시작 (로그인 + 온보딩) ───────────────────────────────────
export type StartStep =
  | "login" | "login-error" | "goal-select" | "goal-select-filtered" | "goal-select-direct" | "period" | "sub-goals" | "sub-goals-custom"
  | "checklists" | "checklists-custom" | "week-days" | "week-days-late" | "summary" | "save-error";

export function startApi(step: StartStep): RequestHandler[] {
  const english = SAMPLE_GOALS[0];
  const custom = { id: "custom", n: 2 as const, category: "health" as const, name: "수영 배우기", subs: [] };
  // 예시 목표를 고르면 세부목표 앞 3개 · 체크리스트 묶음마다 앞 2개가 미리 골라져 있다 (flows 4 · 5단계)
  const preset = (g: typeof english) => {
    const subs = g.subs.slice(0, 3);
    return { subs: subs.map((x) => x.id), checklists: subs.flatMap((x) => x.checklists.slice(0, 2).map((c) => c.id)) };
  };
  const base = { goal: english, start: TODAY, end: "2027-03-16", ...preset(english) };
  // 로그인 · 목표 고르기 첫 화면은 아직 고른 목표가 없다 — 고르면 그 목표의 기본 선택이 채워진다
  const none = { goal: null, start: TODAY, end: "2027-03-16", subs: [] as string[], checklists: [] as string[] };
  const isCustom = step === "sub-goals-custom" || step === "checklists-custom";
  const draft =
    step === "login" || step === "login-error" || step === "goal-select"
      ? none
      : step === "goal-select-filtered"
        ? { ...none, goal: SAMPLE_GOALS[1] } // 러닝을 고른 채 분야 칩만 「공부·어학」으로 바꾼 모습
        : step === "goal-select-direct"
          ? { ...none, goal: { ...custom, category: undefined as never } } // 직접 입력을 연 모습 — 분야를 직접 고르기 전이라 필터 「건강」을 따라 정해져 있다 (필터를 「전체」로 하면 미선택)
          : isCustom
          ? { ...base, goal: custom, subs: ["u1"], checklists: [], customSubs: [{ id: "u1", name: "자유형 호흡 익히기" }] }
          : base;
  return [
    http.get("/api/onboarding", () =>
      ok({
        step: step === "goal-select-filtered" || step === "goal-select-direct" ? "goal-select" : step,
        // 분야 칩 — filtered 는 「공부·어학」 · 직접 입력 경로(수영 배우기)는 그 목표의 분야(운동·건강)의 추천을 보인다 — 목표와 추천 제목의 분야가 같아야 한다 (flows 4b · rv-77)
        category: step === "goal-select-filtered" ? "study" : step === "sub-goals-custom" || step === "goal-select-direct" ? "health" : "all",
        draft,
        // 마지막 날들에 시작하는 사람 — 이번 주에는 토 · 일 이틀만 남는다 (week-days-late)
        today: step === "week-days-late" ? "2026-12-19" : TODAY,
        daysLeft: weekDates(step === "week-days-late" ? "2026-12-19" : TODAY).filter((d) => d >= (step === "week-days-late" ? "2026-12-19" : TODAY)).length,
        samples: SAMPLE_GOALS,
        similar: SIMILAR,
        weekdays: WEEKDAYS,
      }),
    ),
    http.post("/api/auth/kakao", async () => {
      await delay(300);
      return ok({ next: "goal-select" });
    }),
    http.post("/api/onboarding/complete", async ({ request }) => {
      const body = (await request.json()) as {
        goal: { name: string; n: GoalN; category: Category; sampleId?: string };
        period: { start: string; end: string };
        subs: { id: string; name: string }[];
        checklists: { id: string; name: string; sub?: string; days: Weekday[] }[];
        firstDate: string;
      };
      await delay(500);
      // 실서버 입력 검사(worker/src/api.ts validateOnboarding)와 같은 거절 — 이름 60자 · 첫 배치는 기간 안 · 체크리스트마다 요일 하나 이상
      const named = (v: string) => v.trim().length > 0 && v.length <= 60;
      const { start, end } = body.period;
      if (!named(body.goal.name) || !start || !end || end < start || body.firstDate < start || body.firstDate > end || !body.subs.length || !body.subs.every((x) => named(x.name)) || !body.checklists.every((c) => named(c.name) && c.days.length > 0)) return fail(400);
      // 고른 것이 오늘 · 목표 화면에 보이도록 새 목표로 저장한다 (wk-05) — 온보딩을 마친 사용자는 샘플 없이 자기 데이터만 본다 (22.5)
      db.startedEmpty = true;
      const gid = `go${db.addedGoals.length}`;
      db.addedGoals.push({ id: gid, n: body.goal.n, category: body.goal.category, sampleId: body.goal.sampleId, name: body.goal.name, start: body.period.start, end: body.period.end });
      const subIds = new Map<string, string>();
      body.subs.forEach((sub, i) => {
        const id = `sx${db.extraSubs.length}`;
        subIds.set(sub.id, id);
        db.extraSubs.push({ id, goal: gid, name: sub.name, start: body.period.start, end: body.period.end });
        void i;
      });
      const firstSub = [...subIds.values()][0] ?? "";
      for (const c of body.checklists) {
        db.extraChecklists.push({ id: `cx${db.extraChecklists.length}`, goal: gid, sub: (c.sub ? subIds.get(c.sub) : undefined) ?? firstSub, name: c.name, days: c.days, count: c.days.length, from: body.firstDate });
      }
      db.firstDate = body.firstDate;
      db.firstCount = body.checklists.reduce((n, c) => n + c.days.filter((w) => weekDates(body.firstDate).some((d) => d >= body.firstDate && d <= end && weekdayOf(d) === w)).length, 0);
      return ok({ next: "today" });
    }),
  ];
}

export const neverResolve = (url: string) => http.get(url, async () => {
  await delay("infinite");
  return ok();
});
export const serverError = (url: string) => http.get(url, () => fail(500));
