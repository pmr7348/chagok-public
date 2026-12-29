import { TODAY, addDays, weekDates, weekStart, weekdayOf, WEEKDAYS, type Weekday } from "../../lib/dates.ts";
import type { GoalN } from "../../lib/goalColor.ts";
import type { Category } from "../../lib/goalIcon.ts";
import { db, type CellState } from "../store.ts";
import { percent, tallyOf, type Tally } from "../../lib/rate.ts";

export type { GoalN };
export type Goal = { id: string; n: GoalN; category: Category; sampleId?: string | null; name: string; start: string; end: string };

export const GOALS: Goal[] = [
  { id: "g1", n: 1, category: "study", sampleId: "english", name: "영어 회화 늘리기", start: "2026-11-23", end: "2027-02-28" },
  { id: "g2", n: 2, category: "health", sampleId: "running", name: "러닝 습관 만들기", start: "2026-11-30", end: "2027-03-14" },
  { id: "g3", n: 3, category: "reading", sampleId: "reading", name: "독서 챌린지", start: "2026-12-01", end: "2027-01-31" },
];

/** start · end 가 없으면 세부목표 기간을 그대로 따른다 */
export type Checklist = { id: string; goal: string; sub: string; name: string; days: Weekday[]; count: number; start?: string | null; end?: string | null };

export const SUB_GOALS = [
  { id: "s1", goal: "g1", name: "일상 표현 익히기", start: "2026-11-23", end: "2027-01-31" },
  { id: "s2", goal: "g1", name: "단어 늘리기", start: "2026-11-23", end: "2027-02-28" },
  { id: "s3", goal: "g2", name: "주 3회 달리기", start: "2026-11-30", end: "2027-03-14" },
  { id: "s4", goal: "g2", name: "몸 풀기 습관", start: "2026-11-30", end: "2027-03-14" },
  { id: "s5", goal: "g3", name: "매일 읽기", start: "2026-12-01", end: "2027-01-31" },
  { id: "s6", goal: "g3", name: "기록 남기기", start: "2026-12-01", end: "2027-01-31" },
];

export const CHECKLISTS: Checklist[] = [
  { id: "c1", goal: "g1", sub: "s1", name: "영어 쉐도잉 20분", days: ["mon", "wed", "fri"], count: 3 },
  { id: "c2", goal: "g1", sub: "s2", name: "영어 단어 20개 외우기", days: ["tue", "wed", "thu"], count: 3 },
  { id: "c3", goal: "g2", sub: "s3", name: "러닝 30분", days: ["mon", "wed", "fri", "sat"], count: 4 },
  { id: "c4", goal: "g2", sub: "s4", name: "스트레칭 10분", days: ["tue", "wed", "sun"], count: 3 },
  { id: "c5", goal: "g3", sub: "s5", name: "책 30쪽 읽기", days: ["mon", "tue", "wed", "thu", "fri"], count: 5 },
  { id: "c6", goal: "g3", sub: "s6", name: "독서 노트 쓰기", days: ["fri", "sun"], count: 2 },
  // 트레이에 있는 「주 n회」 항목 — 트레이의 이름과 같은 체크리스트여야 놓은 뒤에도 같은 이름이다 (B-17)
  { id: "c7", goal: "g1", sub: "s1", name: "영어 뉴스 한 편 읽기", days: [], count: 3 },
  { id: "c8", goal: "g2", sub: "s3", name: "러닝 기록 남기기", days: [], count: 2 },
];

const withEdit = <T extends { id: string }>(x: T): T => {
  const e = db.edits.get(x.id);
  return e ? ({ ...x, ...e } as T) : x;
};
/** 기본 목표 + 새로 만든 목표 (고친 값 반영) */
/** 목표 없음으로 시작한 사용자(온보딩을 마친 사람 포함)는 샘플 목표 · 세부목표 · 체크리스트 · 기본 배치를 보지 않는다 (design-rules 22.5) */
export const allGoals = (): Goal[] => [...(db.startedEmpty ? [] : GOALS), ...db.addedGoals].map(withEdit);
export const allSubs = () => [...(db.startedEmpty ? [] : SUB_GOALS), ...db.extraSubs].map(withEdit);
/** 기본 체크리스트 + 새로 만든 체크리스트 (고친 값 반영) */
export const allChecklists = (): Checklist[] => [...(db.startedEmpty ? [] : CHECKLISTS), ...db.extraChecklists].map(withEdit);

// ── 놓일 수 있는 기간 (실서버 checklist_window 와 같은 규칙 · QA C-01 · C-03) ──
export type Window = { from: string; to: string };
const later = (a: string, b: string) => (a > b ? a : b);
const sooner = (a: string, b: string) => (a < b ? a : b);
function windowFrom(goals: Goal[], subs: { id: string; goal: string; start: string; end: string }[], lists: Checklist[], id: string): Window | null {
  const c = lists.find((x) => x.id === id);
  if (!c) return null;
  const s = subs.find((x) => x.id === c.sub);
  const g = goals.find((x) => x.id === (s?.goal ?? c.goal));
  if (!g) return null;
  return {
    from: [g.start, s?.start ?? g.start, c.start ?? s?.start ?? g.start].reduce(later),
    to: [g.end, s?.end ?? g.end, c.end ?? s?.end ?? g.end].reduce(sooner),
  };
}
/** 지금 값 기준 — 목표 · 세부목표 · 체크리스트 기간이 겹치는 첫날 ~ 끝날 (겹치지 않으면 from > to). API 의 `from` · `to` */
export const windowOf = (checklistId: string): Window | null => windowFrom(allGoals(), allSubs(), allChecklists(), checklistId);
/** 고치기 전 값 기준 — 기간을 고쳐도 지난 날의 기록은 그대로 남는다 */
const originalWindowOf = (checklistId: string): Window | null =>
  windowFrom([...GOALS, ...db.addedGoals], [...SUB_GOALS, ...db.extraSubs], [...CHECKLISTS, ...db.extraChecklists], checklistId);
const inWindow = (b: { item: string; date: string; state: CellState }): boolean => {
  if (b.date >= TODAY && b.state === "done") return true;
  const w = b.date < TODAY ? originalWindowOf(b.item) : windowOf(b.item);
  return !w || (b.date >= w.from && b.date <= w.to);
};

export const goalOf = (checklistId: string) => {
  const c = allChecklists().find((x) => x.id === checklistId)!;
  return allGoals().find((g) => g.id === c.goal) ?? GOALS[0];
};
export const nOf = (checklistId: string): GoalN => goalOf(checklistId).n;

type Entry = [string, string | null, number];
/** 주간 배치 기본 틀 (월요일 시작) — [체크리스트, 시간, 길이(시간)] */
const PLAN: Record<Weekday, Entry[]> = {
  mon: [["c1", "07:30", 1], ["c3", "19:00", 1], ["c5", "21:00", 1]],
  tue: [["c2", null, 1], ["c5", "21:00", 1], ["c4", "22:00", 1]],
  wed: [["c1", "07:30", 1], ["c2", null, 1], ["c3", "19:00", 1], ["c5", "21:00", 1], ["c4", "22:00", 1]],
  thu: [["c2", null, 1], ["c5", "21:00", 1]],
  fri: [["c1", "07:30", 1], ["c3", "19:00", 1], ["c5", "21:00", 1], ["c6", "22:00", 1]],
  sat: [["c3", "09:00", 2]],
  sun: [["c4", "10:00", 1], ["c6", "21:00", 1]],
};

export type Flags = {
  /** 이번 주 지난 날(14 · 15일)에 놓친 일이 있다 — 기본은 처리를 마친 세계(14 · 15일 모두 완료)라 모든 화면의 같은 날 숫자가 같다. 놓친 일 상태(today.missed)만 true (rv-34) */
  missed?: boolean;
  /** 오늘 할 일이 모두 완료 */
  allDone?: boolean;
  /** 오늘 배치가 하나도 없다 */
  empty?: boolean;
};

export type Block = {
  id: string;
  /** 목표 id (goal 과 goalId 는 같은 값 — 응답은 goalId) */
  goal: string;
  goalId: string;
  item: string;
  name: string;
  n: GoalN;
  category: Category;
  sampleId?: string | null;
  date: string;
  time: string | null;
  len: number;
  state: CellState;
  /** 이 할 일을 놓을 수 있는 첫날 · 끝날 */
  from: string;
  to: string;
  /** 요일 지정으로 저절로 놓인 칸이면 true · 직접 놓거나 옮긴 칸이면 false */
  auto: boolean;
};

const MISSED_IDS = new Set(["2026-12-14:c3", "2026-12-15:c4"]);
/** 지난 주들의 기록 — 주마다 달성률이 다르게 (돌아보기 주 선택 · 월간 · 목표 누적이 같은 기록에서 나온다 · wk-55) */
const PAST_MISSED = new Set([
  "2026-11-23:c1", "2026-11-25:c2", "2026-11-26:c2", "2026-11-28:c3",
  "2026-11-30:c3", "2026-12-01:c1", "2026-12-02:c2", "2026-12-03:c5", "2026-12-04:c3", "2026-12-04:c1", "2026-12-05:c3", "2026-12-06:c6",
]);

function stateFor(date: string, id: string, item: string, flags: Flags): CellState {
  const key = `${date}:${item}`;
  const override = db.checks.get(key);
  if (override !== undefined) return override ? "done" : date < TODAY ? "missed" : "planned";
  if (date < TODAY) {
    if (db.missedHandled.get(key) === "done") return "done";
    if (PAST_MISSED.has(key)) return "missed";
    return flags.missed === true && MISSED_IDS.has(key) ? "missed" : "done";
  }
  if (date === TODAY) {
    if (flags.allDone) return "done";
    return item === "c1" && !flags.empty ? "done" : "planned";
  }
  void id;
  return "planned";
}

/** 그 날짜의 블록 (기본 틀 + 새로 놓은 것 − 취소한 것 + 옮긴 것) */
export function blocksOn(date: string, flags: Flags = {}): Block[] {
  if (flags.empty && date === TODAY) return [];
  const lists = allChecklists();
  const goals = allGoals();
  const mk = (id: string, item: string, time: string | null, len: number, state: CellState, auto: boolean): Block | null => {
    const c = lists.find((x) => x.id === item);
    if (!c) return null;
    const g = goals.find((x) => x.id === c.goal) ?? GOALS[0];
    const w = windowOf(item) ?? { from: g.start, to: g.end };
    return { id, goal: g.id, goalId: g.id, item, name: c.name, n: g.n, category: g.category, sampleId: g.sampleId, date, time, len, state, from: w.from, to: w.to, auto };
  };
  const day = weekdayOf(date);
  // 요일을 고친 예시 체크리스트는 오늘부터 고친 요일로 놓는다 (지난 날 기록은 기본 틀 그대로 · C-19)
  const editedDays = (item: string): Weekday[] | null => (date >= TODAY ? ((db.edits.get(item)?.days as Weekday[] | undefined) ?? null) : null);
  const plan = db.startedEmpty ? [] : PLAN[day];
  const base = plan.map(([item, time, len], i) => {
    const days = editedDays(item);
    if (days && !days.includes(day)) return null;
    return mk(`b-${date}-${item}-${i}`, item, time, len, stateFor(date, `b-${date}-${item}-${i}`, item, flags), true);
  });
  const moreDays = db.startedEmpty
    ? []
    : CHECKLISTS.filter((c) => editedDays(c.id)?.includes(day) && !plan.some(([item]) => item === c.id)).map((c) => {
        const at = WEEKDAYS.flatMap((w) => PLAN[w]).find(([item]) => item === c.id);
        return mk(`b-${date}-${c.id}-e`, c.id, at?.[1] ?? null, at?.[2] ?? 1, stateFor(date, "", c.id, flags), true);
      });
  // 새로 만든 체크리스트 중 요일 지정인 것은 그 요일마다 자동 배치된다
  const auto = db.extraChecklists
    .filter((c) => (editedDays(c.id) ?? c.days).includes(day) && date >= c.from)
    .map((c, i) => mk(`b-${date}-${c.id}-x${i}`, c.id, null, 1, stateFor(date, "", c.id, flags), true));
  const added = db.addedBlocks.filter((b) => b.date === date).map((b) => mk(b.id, b.item, b.time, b.len, b.state, false));
  // 놓친 일을 다른 날로 옮기거나 다음 주로 넘겼으면 원래 자리에서는 사라진다 (옮긴 날 블록은 addedBlocks 에 있다)
  const gone = (b: Block) => {
    const h = handledOf(b);
    return b.date < TODAY && (h === "moved" || h === "next-week");
  };
  // 놓일 수 있는 기간 밖 · 지운 목표 · 세부목표 · 체크리스트의 블록은 없다
  const subOf = (item: string) => lists.find((c) => c.id === item)?.sub ?? "";
  return [...base, ...moreDays, ...auto, ...added].filter(
    (b): b is Block => !!b && inWindow(b) && !db.removedGoals.has(b.goal) && !db.removedBlocks.has(b.id) && !db.removedItems.has(b.item) && !db.removedItems.has(subOf(b.item)) && !gone(b),
  ).map((b) => (b.date < TODAY && !db.checks.has(`${b.date}:${b.item}`) && handledOf(b) === "done" ? { ...b, state: "done" as const } : b));
}

/** 놓친 일 처리 기록 — 칸 id 로 남긴 것이 먼저다 (같은 날 같은 할 일이 둘이어도 고른 칸만) */
export function handledOf(b: { date: string; item: string; id: string }) {
  return db.missedHandled.get(`${b.date}:${b.item}:${b.id}`) ?? db.missedHandled.get(`${b.date}:${b.item}`);
}

/** 한 주(7일) 모든 블록 — 옮긴 블록 반영 */
export function weekBlocks(anyDate: string, flags: Flags = {}): Block[] {
  const dates = weekDates(anyDate);
  const out: Block[] = [];
  for (const d of dates) out.push(...blocksOn(d, flags));
  // 옮긴 블록: 원래 날짜에서 빼고 새 날짜에 둔다
  const result = out.filter((b) => !db.movedBlocks.has(b.id));
  for (const [id, to] of db.movedBlocks) {
    const orig = out.find((b) => b.id === id);
    if (!orig || !dates.includes(to)) continue;
    const checked = db.checks.get(`${to}:${orig.item}`);
    const state: CellState = checked ? "done" : to < TODAY ? (checked === false ? "missed" : "done") : "planned";
    const time = db.movedTimes.has(id) ? db.movedTimes.get(id)! : orig.time;
    // 시간만 바꾼 칸은 요일 지정 그대로 둔다
    const next: Block = { ...orig, date: to, time, state, auto: to === orig.date && orig.auto };
    if (inWindow(next)) result.push(next);
  }
  return result;
}

export type Cell = { goal: GoalN; state: CellState };
export function dayCells(date: string, flags: Flags = {}): Cell[] {
  return weekBlocks(date, flags)
    .filter((b) => b.date === date)
    .map((b) => ({ goal: b.n, state: b.state }));
}

export function weekStrip(anyDate: string, flags: Flags = {}) {
  const blocks = weekBlocks(anyDate, flags);
  return weekDates(anyDate).map((date) => {
    const cells = blocks.filter((b) => b.date === date).map((b) => ({ goal: b.n, state: b.state }));
    return {
      date,
      weekday: weekdayOf(date),
      planned: cells.length,
      done: cells.filter((c) => c.state === "done").length,
      cells,
    };
  });
}

export function goalSummaries(anyDate: string, flags: Flags = {}) {
  const blocks = weekBlocks(anyDate, flags);
  return allGoals().filter((g) => !db.removedGoals.has(g.id)).map((g) => {
    const mine = blocks.filter((b) => b.goal === g.id);
    const { done, total } = tallyOf(mine);
    return { id: g.id, n: g.n, category: g.category, sampleId: g.sampleId, name: g.name, done, total, rate: percent(done, total) };
  });
}

/** 기간(from ~ to) 안의 배치 블록 — 한 번 센다(주 경계에서 겹치지 않게 id 로 걸러냄). 달성률의 유일한 출처 */
export function blocksBetween(from: string, to: string, pick: (b: Block) => boolean): Block[] {
  const seen = new Map<string, Block>();
  for (let d = from; d <= addDays(to, 6); d = addDays(d, 7)) {
    for (const b of weekBlocks(d)) if (b.date >= from && b.date <= to && pick(b)) seen.set(b.id, b);
  }
  return [...seen.values()];
}
/** 목표 전체 기간 누적(시작일 ~ 오늘, 미래 배치 제외) — goal-detail 큰 링 · 세부목표 */
export const goalTotalTally = (g: Goal): Tally => tallyOf(blocksBetween(g.start, g.end < TODAY ? g.end : TODAY, (b) => b.goal === g.id));
export const subTotalTally = (sub: { id: string; start: string; end: string }): Tally => {
  const ids = new Set(allChecklists().filter((c) => c.sub === sub.id).map((c) => c.id));
  return tallyOf(blocksBetween(sub.start, sub.end < TODAY ? sub.end : TODAY, (b) => ids.has(b.item)));
};

export const isoWeekStart = weekStart;
export { WEEKDAYS, addDays };
