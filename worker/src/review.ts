// ⑤ 돌아보기 · 주 고르기 — 날짜별 예정 · 완료(데이터베이스 day_tally)를 사용자 주 규칙으로 묶는다
// 가짜 서버 src/mocks/api.ts 의 weekIndex · reviewApi · pickerCells · pickerMonths 와 같은 규칙 (실제 기록 모드)
import { addDays, prevWeekStart, weekEnd, weekStart, weekdayOf, type WeekRule } from "./dates.ts";

export type Tally = { date: string; total: number; done: number };
export type Rate = number | null;
export type Kind = "this" | "last" | "other";
export type WeekRow = { start: string; end: string; kind: Kind; total: number; done: number; rate: Rate; baseEmpty: boolean };
export type PickerCell = { start: string; end: string; week: number; kind: "recorded" | "none" | "base" | "locked"; rate: Rate; thisWeek: boolean };
export type PickerMonth = { key: string; year: number; month: number; lastWeek: number; average: Rate; cells: PickerCell[] };

export const percent = (done: number, total: number): Rate => (total > 0 ? Math.round((done / total) * 100) : null);
/** 토 · 일이면 이번 주를 돌아볼 수 있다 (화면 review 와 같은 규칙) */
export const isWeekend = (today: string) => ["sat", "sun"].includes(weekdayOf(today));
/** 그 주가 든 달 = 주 첫날 + 3일의 달 (화면 weekParts) */
export const monthKeyOf = (start: string) => addDays(start, 3).slice(0, 7);
export const weekNoOf = (start: string) => Math.ceil(Number(addDays(start, 3).slice(8, 10)) / 7);

export type History = { today: string; rule: WeekRule; thisWs: string; weekend: boolean; max: string; index: WeekRow[] };

/** 볼 수 있는 가장 최근 주(기본 주) — 토 · 일 = 이번 주 · 월~금 = 지난주 */
export function baseWeek(today: string, rule: WeekRule): string {
  const thisWs = weekStart(today, rule);
  return isWeekend(today) ? thisWs : prevWeekStart(thisWs, rule);
}

/** 기본 주부터 첫 기록 주까지 (최신 → 과거). 기록이 하나도 없으면 [] */
export function history(tallies: Tally[], today: string, rule: WeekRule): History {
  const thisWs = weekStart(today, rule);
  const weekend = isWeekend(today);
  const max = baseWeek(today, rule);
  const kindOf = (s: string): Kind => (s === thisWs ? "this" : s === prevWeekStart(thisWs, rule) ? "last" : "other");
  const byDate = new Map(tallies.map((t) => [t.date, t]));
  const rows: WeekRow[] = [];
  if (tallies.length) {
    const earliest = tallies.reduce((m, t) => (t.date < m ? t.date : m), tallies[0].date);
    let first = weekStart(earliest, rule);
    if (first > max) first = max;
    for (let s = max, guard = 0; s >= first && guard < 2000; s = prevWeekStart(s, rule), guard++) {
      const end = weekEnd(s, rule);
      let total = 0;
      let done = 0;
      for (let d = s; d <= end; d = addDays(d, 1)) {
        const t = byDate.get(d);
        if (t) {
          total += t.total;
          done += t.done;
        }
      }
      rows.push({ start: s, end, kind: kindOf(s), total, done, rate: percent(done, total), baseEmpty: false });
    }
    // 첫 기록 이전 주는 만들지 않는다
    while (rows.length && rows[rows.length - 1].total === 0) rows.pop();
    // 기본 주는 기록이 없어도 맨 위에 있다 (쉬었던 주 · pc-68)
    if (rows.length) rows[0].baseEmpty = rows[0].total === 0;
  }
  return { today, rule, thisWs, weekend, max, index: rows };
}

export type ReviewWeek = { bars: { total: number; done: number }[]; goals: unknown[]; missedItems?: unknown[] };
export type Planned = { placed: number; confirmed: boolean; touched: boolean };

/** GET /api/review 응답 — ws: 볼 주 첫날 · week: review_week 결과 · planned: 계획할 주의 week_planned 결과 */
export function reviewBody(h: History, ws: string, week: ReviewWeek, planned: Planned) {
  const { index, max, thisWs, weekend, rule, today } = h;
  const total = week.bars.reduce((n, b) => n + b.total, 0);
  const done = week.bars.reduce((n, b) => n + b.done, 0);
  const records = index.filter((r) => r.total > 0);
  const prev = records.find((r) => r.start < ws)?.start ?? null;
  const next = [...index].reverse().find((r) => r.start > ws && (r.total > 0 || r.start === max))?.start ?? null;
  const noRecord = index.length === 0;
  const kind: Kind = ws === thisWs ? "this" : ws === prevWeekStart(thisWs, rule) ? "last" : "other";
  return {
    empty: noRecord,
    today,
    week: { start: ws, end: weekEnd(ws, rule), isCurrent: ws === thisWs, kind },
    meter: { total, done, rate: percent(done, total) },
    bars: week.bars,
    goals: week.goals,
    // 그 주에 놓친 일 — 무엇을 놓쳤는지 돌아보기에서 바로 본다 (QA B-30)
    missedItems: week.missedItems ?? [],
    nav: { prev, next },
    gap: !noRecord && total === 0,
    lastRecord: records[0]?.start ?? null,
    autoOnly: 0,
    // 계획할 주(토 · 일 = 다음 주 · 월~금 = 이번 주)를 이미 「계획함」으로 만들었으면 (flows F6 1b)
    planned: planned.touched ? { kind: planned.placed > 0 ? "placed" : "confirmed", week: weekend ? "next" : "this", count: planned.placed } : null,
  };
}

/** 주 고르기 칸 — 고를 수 있는 주 · 고를 수 없는 주(기록 없음 · 진행 중)를 최신 → 과거 순으로 */
export function pickerCells(h: History): PickerCell[] {
  const { index, max, thisWs, weekend, rule } = h;
  if (!index.length) return [];
  const inProgress = !weekend;
  const byStart = new Map(index.map((r) => [r.start, r]));
  const earliest = index[index.length - 1].start;
  // 첫 기록 주가 든 달의 앞쪽 주까지 칸을 만든다 (기록 없는 주 = 점선)
  const floorKey = monthKeyOf(earliest);
  const out: PickerCell[] = [];
  let s = inProgress ? thisWs : max;
  for (let guard = 0; guard < 2000; guard++) {
    const row = byStart.get(s);
    const base = { start: s, end: weekEnd(s, rule), week: weekNoOf(s), thisWeek: !inProgress && s === thisWs };
    if (inProgress && s === thisWs) out.push({ ...base, kind: "locked", rate: null });
    else if (row && row.total > 0) out.push({ ...base, kind: "recorded", rate: row.rate });
    else if (s === max) out.push({ ...base, kind: "base", rate: null });
    else out.push({ ...base, kind: "none", rate: null });
    if (s <= earliest && monthKeyOf(prevWeekStart(s, rule)) !== floorKey) break;
    s = prevWeekStart(s, rule);
  }
  return out;
}

/** GET /api/week-picker/years 응답 */
export function pickerYears(h: History) {
  const cells = pickerCells(h);
  // 연도 탭은 볼 것이 있는 달(칸이 전부 점선이 아닌 달)이 있는 해만
  const shown = new Set(cells.filter((c) => c.kind !== "none").map((c) => monthKeyOf(c.start)));
  const years = [...new Set(cells.filter((c) => shown.has(monthKeyOf(c.start))).map((c) => Number(monthKeyOf(c.start).slice(0, 4))))].sort((a, b) => b - a);
  const kind: Kind = h.max === h.thisWs ? "this" : h.max === prevWeekStart(h.thisWs, h.rule) ? "last" : "other";
  return { today: h.today, years, defaultWeek: { start: h.max, kind }, inProgress: !h.weekend && cells.length > 0 };
}

/** GET /api/week-picker/months?year= 응답 — 월 평균 = 끝난(고를 수 있는) 주만 · 완료 합 ÷ 예정 합 */
export function pickerMonths(h: History, year: number): { year: number; months: PickerMonth[] } {
  const groups = new Map<string, PickerCell[]>();
  for (const c of pickerCells(h)) {
    const key = monthKeyOf(c.start);
    if (Number(key.slice(0, 4)) !== year) continue;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const byStart = new Map(h.index.map((r) => [r.start, r]));
  const months = [...groups.entries()]
    .filter(([, list]) => list.some((c) => c.kind !== "none"))
    .map(([key, list]) => {
      const asc = [...list].sort((a, b) => (a.start < b.start ? -1 : 1));
      const sum = asc
        .filter((c) => c.kind === "recorded")
        .reduce((a, c) => ({ done: a.done + (byStart.get(c.start)?.done ?? 0), total: a.total + (byStart.get(c.start)?.total ?? 0) }), { done: 0, total: 0 });
      return { key, year, month: Number(key.slice(5, 7)), lastWeek: asc[asc.length - 1].week, average: percent(sum.done, sum.total), cells: asc };
    });
  return { year, months };
}
