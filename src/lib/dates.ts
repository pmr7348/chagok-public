import { t } from "./content.ts";
import { API_LIVE } from "./env.ts";

/** 한국 시간(Asia/Seoul) 기준 지금 날짜 YYYY-MM-DD */
function seoulToday(): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const g = (type: string) => p.find((x) => x.type === type)?.value ?? "";
  return `${g("year")}-${g("month")}-${g("day")}`;
}

/** "오늘" — live 는 앱을 연 시점의 한국 날짜 · mock 은 캡처가 흔들리지 않게 고정 (수요일) */
export const TODAY = API_LIVE ? seoulToday() : "2026-12-16";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

const DAY_MS = 86_400_000;

export function parse(date: string): Date {
  const [y, m, d] = date.split(/\D/).map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function addDays(date: string, n: number): string {
  return iso(new Date(parse(date).getTime() + n * DAY_MS));
}
export function weekdayOf(date: string): Weekday {
  const js = parse(date).getUTCDay(); // 0 = 일
  return WEEKDAYS[(js + 6) % 7];
}
// ── 주 경계 (flows 「주 경계 규칙」) — 설정의 주 시작 요일을 다음 주부터 적용하고 전환 주를 한 번 둔다 ──
type StartDay = "mon" | "sun";
let startDay: StartDay = "mon";
/** 요일 바꾸기 전 규칙 · 바뀐 규칙이 처음 적용되는 날(이번 주가 끝난 다음 날) */
let swap: { from: StartDay; at: string } | null = null;

const startIdx = (m: StartDay) => (m === "mon" ? 0 : 6);
const plainStart = (date: string, m: StartDay) => addDays(date, -((WEEKDAYS.indexOf(weekdayOf(date)) - startIdx(m) + 7) % 7));

/** 주 시작 요일 설정 값 (모의 서버와 화면이 같은 모듈을 본다) */
export const getWeekStartMode = (): StartDay => startDay;
export const weekdayOrder = (): Weekday[] => (startDay === "sun" ? ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] : WEEKDAYS);
export function setWeekStartMode(next: StartDay) {
  if (next === startDay) return;
  if (swap && swap.from === next) {
    swap = null;
    startDay = next;
    return;
  }
  const curEnd = weekRange(TODAY)[1];
  swap = { from: startDay, at: addDays(curEnd, 1) };
  startDay = next;
}

/** 서버 규칙을 그대로 적용 (live) — prev · from 이 있으면 바꾼 요일이 아직 적용 전이라 전환 주를 만든다 */
export function applyWeekRule(rule: { weekStart: StartDay; weekStartPrev?: StartDay | null; weekStartFrom?: string | null }) {
  startDay = rule.weekStart === "sun" ? "sun" : "mon";
  swap = rule.weekStartPrev && rule.weekStartFrom ? { from: rule.weekStartPrev, at: rule.weekStartFrom } : null;
}
/** PUT /api/me/week-start 응답 { weekStart, appliesFrom } 적용 — appliesFrom 이 null 이면 전환 없음(바꾸기 취소 포함) */
export function applyWeekStartChange(res: { weekStart: StartDay; appliesFrom: string | null }) {
  applyWeekRule({ weekStart: res.weekStart, weekStartPrev: res.appliesFrom ? startDay : null, weekStartFrom: res.appliesFrom });
}

/** 그 날짜가 든 주의 첫날 · 마지막 날 — 바꾼 요일이 적용되기 전 주는 옛 규칙, 전환 주는 6일(월→일) 또는 8일(일→월) */
export function weekRange(date: string): [string, string] {
  if (!swap) {
    const s = plainStart(date, startDay);
    return [s, addDays(s, 6)];
  }
  if (date < swap.at) {
    const s = plainStart(date, swap.from);
    return [s, addDays(s, 6)];
  }
  let newFirst = addDays(swap.at, 6); // 이 날 이후 처음 오는 새 시작 요일부터 7일 주가 이어진다
  while (WEEKDAYS.indexOf(weekdayOf(newFirst)) !== startIdx(startDay)) newFirst = addDays(newFirst, 1);
  if (date < newFirst) return [swap.at, addDays(newFirst, -1)];
  const s = plainStart(date, startDay);
  return [s, addDays(s, 6)];
}
export const weekStart = (date: string): string => weekRange(date)[0];
export const weekEnd = (date: string): string => weekRange(date)[1];
export function weekDates(date: string): string[] {
  const [s, e] = weekRange(date);
  const out: string[] = [];
  for (let d = s; d <= e; d = addDays(d, 1)) out.push(d);
  return out;
}
/** 지금 next 로 바꾸면 처음 적용되는 날 · 그 전 주의 날 수. 바꿀 것이 없으면 null (고르기 전 안내 · 설정 그대로 둔다) */
export function previewWeekStart(next: StartDay): { first: string; days: number } | null {
  if (next === startDay) return null;
  const keep = { startDay, swap };
  setWeekStartMode(next);
  // 아직 적용 전인 바꾸기를 취소하는 경우(swap 없음)에는 알릴 전환 주가 없다
  const result = swap ? { first: firstAppliedDate(), days: weekDates(swap.at).length } : null;
  startDay = keep.startDay;
  swap = keep.swap;
  return result;
}
/** 바꾼 주 시작 요일이 처음 한 주의 첫날이 되는 날짜 (전환 주 다음 날) */
export const firstAppliedDate = (): string => (swap ? addDays(weekRange(swap.at)[1], 1) : addDays(weekEnd(TODAY), 1));
export const nextWeekStart = (start: string): string => addDays(weekEnd(start), 1);
export const prevWeekStart = (start: string): string => weekStart(addDays(start, -1));
export const dayOf = (date: string) => Number(date.slice(8, 10));
export const monthOf = (date: string) => Number(date.slice(5, 7));
export const yearOf = (date: string) => Number(date.slice(0, 4));

export const weekdayShort = (w: Weekday) => t(`common.weekday.short.${w}`);
export const weekdayLong = (w: Weekday) => t(`common.weekday.long.${w}`);
/** "{요일}요일" 의 {weekday} 자리에 들어갈 한 글자 */
export const weekdayChar = (date: string) => weekdayShort(weekdayOf(date));

export const dateShort = (date: string) => t("common.format.date-short", { month: monthOf(date), day: dayOf(date) });
export const dateLong = (date: string) =>
  t("common.format.date-long", { month: monthOf(date), day: dayOf(date), weekday: weekdayChar(date) });
export const range = (start: string, end: string) => t("common.format.range", { start: dateShort(start), end: dateShort(end) });
export const percent = (n: number) => t("common.format.percent", { n });

/** 주 이름 — 주의 4번째 날(월요일 시작이면 목요일)이 속한 달 기준 (content common.week.name 규칙). 11/30 ~ 12/6 → 12월 1주 */
export function weekParts(start: string): { month: number; week: number } {
  const mid = addDays(start, 3);
  return { month: monthOf(mid), week: Math.ceil(dayOf(mid) / 7) };
}
export const weekName = (start: string) => t("common.week.name", weekParts(start));
/** 오늘 기준 그 주를 부르는 말 — 이번 주 · 지난주 · 다음 주, 그 밖은 주 이름 */
export function weekLabel(start: string, today: string = TODAY): string {
  const cur = weekStart(today);
  if (start === cur) return t("common.week.this");
  if (start === prevWeekStart(cur)) return t("common.week.last");
  if (start === nextWeekStart(cur)) return t("common.week.next");
  return weekName(start);
}

/** 주 기간 글 — 같은 달이면 range-same-month · 달이 다르면 range (content common.week.*) */
export function weekRangeText(start: string): string {
  const [s, e] = weekRange(start);
  return monthOf(s) === monthOf(e)
    ? t("common.week.range-same-month", { month: monthOf(s), start: dayOf(s), end: dayOf(e) })
    : t("common.week.range", { startMonth: monthOf(s), startDay: dayOf(s), endMonth: monthOf(e), endDay: dayOf(e) });
}

export const isBefore = (a: string, b: string) => a < b;

/** 시간표 줄 라벨 — "07:00" 꼴 숫자 (시간 데이터 형식) */
export const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`;
export const HOURS = Array.from({ length: 16 }, (_, i) => i + 7);
export const hourOf = (time: string | null): number | null => (time ? Number(time.slice(0, 2)) : null);
