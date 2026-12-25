// 날짜 · 주 경계 — 화면의 src/lib/dates.ts 와 같은 규칙을 「사용자별 설정을 인자로 받는」 순수 함수로 옮긴 것
// (화면 쪽은 모듈 전역 상태를 쓰지만, Worker 는 여러 사용자가 한 프로세스를 나눠 쓰므로 전역 상태를 두지 않는다)

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export type StartDay = "mon" | "sun";
/** 주 시작 요일 설정 — swap: 바꾸기 전 규칙(from)과 바뀐 규칙이 처음 적용되는 날(at) (flows 「주 경계 규칙」) */
export type WeekRule = { start: StartDay; swap: { from: StartDay; at: string } | null };

const DAY_MS = 86_400_000;

/** 한국 날짜로 오늘 (서버 시계는 UTC) */
export function kstToday(now: number = Date.now()): string {
  return new Date(now + 9 * 3_600_000).toISOString().slice(0, 10);
}

export function parse(date: string): Date {
  const [y, m, d] = date.split(/\D/).map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export const iso = (d: Date): string => d.toISOString().slice(0, 10);
export const addDays = (date: string, n: number): string => iso(new Date(parse(date).getTime() + n * DAY_MS));
export const weekdayOf = (date: string): Weekday => WEEKDAYS[(parse(date).getUTCDay() + 6) % 7];
export const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;

const startIdx = (m: StartDay) => (m === "mon" ? 0 : 6);
const plainStart = (date: string, m: StartDay) => addDays(date, -((WEEKDAYS.indexOf(weekdayOf(date)) - startIdx(m) + 7) % 7));

/** 그 날짜가 든 주의 첫날 · 마지막 날 — 바꾼 요일이 적용되기 전 주는 옛 규칙, 전환 주는 6일(월→일) 또는 8일(일→월) */
export function weekRange(date: string, rule: WeekRule): [string, string] {
  const { start, swap } = rule;
  if (!swap) {
    const s = plainStart(date, start);
    return [s, addDays(s, 6)];
  }
  if (date < swap.at) {
    const s = plainStart(date, swap.from);
    return [s, addDays(s, 6)];
  }
  let newFirst = addDays(swap.at, 6);
  while (WEEKDAYS.indexOf(weekdayOf(newFirst)) !== startIdx(start)) newFirst = addDays(newFirst, 1);
  if (date < newFirst) return [swap.at, addDays(newFirst, -1)];
  const s = plainStart(date, start);
  return [s, addDays(s, 6)];
}
export const weekStart = (date: string, rule: WeekRule) => weekRange(date, rule)[0];
export const weekEnd = (date: string, rule: WeekRule) => weekRange(date, rule)[1];
export function weekDates(date: string, rule: WeekRule): string[] {
  const [s, e] = weekRange(date, rule);
  const out: string[] = [];
  for (let d = s; d <= e; d = addDays(d, 1)) out.push(d);
  return out;
}
export const nextWeekStart = (start: string, rule: WeekRule) => addDays(weekEnd(start, rule), 1);
export const prevWeekStart = (start: string, rule: WeekRule) => weekStart(addDays(start, -1), rule);

/**
 * 주 시작 요일 바꾸기 — 화면 setWeekStartMode 와 같은 규칙. 이번 주가 끝난 다음 날부터 적용한다.
 * 아직 적용 전에 원래 요일로 되돌리면 바꾸기를 취소한다.
 */
export function changeWeekStart(rule: WeekRule, next: StartDay, today: string): WeekRule {
  if (next === rule.start) return rule;
  if (rule.swap && rule.swap.from === next && today < rule.swap.at) return { start: next, swap: null };
  return { start: next, swap: { from: rule.start, at: addDays(weekEnd(today, rule), 1) } };
}
