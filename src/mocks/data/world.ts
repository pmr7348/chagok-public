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

export type Checklist = { id: string; goal: string; sub: string; name: string; days: Weekday[]; count: number };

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

export type Block = { id: string; goal: string; item: string; name: string; n: GoalN; category: Category; sampleId?: string | null; date: string; time: string | null; len: number; state: CellState };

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
  const mk = (id: string, item: string, time: string | null, len: number, state: CellState): Block | null => {
    const c = lists.find((x) => x.id === item);
    if (!c) return null;
    const g = goals.find((x) => x.id === c.goal) ?? GOALS[0];
    return { id, goal: g.id, item, name: c.name, n: g.n, category: g.category, sampleId: g.sampleId, date, time, len, state };
  };
  const base = (db.startedEmpty ? [] : PLAN[weekdayOf(date)]).map(([item, time, len], i) => mk(`b-${date}-${item}-${i}`, item, time, len, stateFor(date, `b-${date}-${item}-${i}`, item, flags)));
  // 새로 만든 체크리스트 중 요일 지정인 것은 그 요일마다 자동 배치된다
  const auto = db.extraChecklists
    .filter((c) => c.days.includes(weekdayOf(date)) && date >= c.from)
    .map((c, i) => mk(`b-${date}-${c.id}-x${i}`, c.id, null, 1, stateFor(date, "", c.id, flags)));
  const added = db.addedBlocks.filter((b) => b.date === date).map((b) => mk(b.id, b.item, b.time, b.len, b.state));
  // 놓친 일을 다른 날로 옮기거나 다음 주로 넘겼으면 원래 자리에서는 사라진다 (옮긴 날 블록은 addedBlocks 에 있다)
  const gone = (b: Block) => {
    const h = db.missedHandled.get(`${b.date}:${b.item}`);
    return b.date < TODAY && (h === "moved" || h === "next-week");
  };
  // 목표 기간 밖의 날에는 그 목표의 블록이 없다 (시작 전 · 끝난 뒤)
  const inGoal = (b: Block) => {
    const g = goals.find((x) => x.id === b.goal);
    return !g || (b.date >= g.start && b.date <= g.end);
  };
  return [...base, ...auto, ...added].filter((b): b is Block => !!b && inGoal(b) && !db.removedBlocks.has(b.id) && !db.removedItems.has(b.item) && !gone(b));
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
    if (orig && dates.includes(to)) result.push({ ...orig, date: to, state: to < TODAY ? "done" : "planned" });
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
