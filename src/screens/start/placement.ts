/** 온보딩 첫 배치 계산 (A-01 · A-02 · A-11) — 화면 · 저장 · 버튼이 같은 값을 쓰는 순수 함수. 날짜는 YYYY-MM-DD 문자열, 다른 모듈에 기대지 않는다.
 *  실서버 규칙: 첫 배치 날짜는 기간 시작일 이상 · 끝 날 이하 (worker/src/api.ts validateOnboarding) */
export type PlanWeekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

const BY_JS_DAY: PlanWeekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_MS = 86_400_000;
const at = (date: string) => Date.parse(`${date}T00:00:00Z`);
const plus = (date: string, n: number) => new Date(at(date) + n * DAY_MS).toISOString().slice(0, 10);
export const planWeekday = (date: string): PlanWeekday => BY_JS_DAY[new Date(at(date)).getUTCDay()];
const later = (a: string, b: string) => (a > b ? a : b);

/** 일을 놓을 수 있는 첫 날 — 오늘과 기간 시작일 가운데 늦은 날 */
export const placeBase = (today: string, start: string | null): string => (start ? later(today, start) : today);

/** 기간 안에 실제로 오는 요일 — 남은 기간이 7일 이상이면 일곱 요일 모두. 기간을 아직 안 골랐으면 모두 */
export function allowedDays(today: string, start: string | null, end: string | null): Set<PlanWeekday> {
  if (!end) return new Set(BY_JS_DAY);
  const base = placeBase(today, start);
  const out = new Set<PlanWeekday>();
  for (let i = 0; i < 7; i++) {
    const d = plus(base, i);
    if (d > end) break;
    out.add(planWeekday(d));
  }
  return out;
}

/** 「다음 주부터 · 이번 주 남은 날로」를 고를 수 있는가 — 이번 주에도 놓을 수 있고 다음 주에도 기간이 남아 있을 때만 두 갈래가 생긴다 */
export const canChooseStartWeek = (today: string, start: string | null, end: string | null, nextWeekFirst: string): boolean =>
  placeBase(today, start) < nextWeekFirst && (!end || end >= nextWeekFirst);

/** 첫 배치 날짜 — 시작점(다음 주부터면 다음 주 첫날) 이후 고른 요일이 처음 오는 날(기간 끝 안). 그런 날이 없으면 시작점 규칙을 풀고, 그래도 없으면 놓을 수 있는 첫 날 */
export function firstPlacement(o: { today: string; start: string | null; end: string | null; nextWeekFirst: string | null; days: Iterable<PlanWeekday> }): string {
  const base = placeBase(o.today, o.start);
  const days = new Set(o.days);
  const tries = o.nextWeekFirst ? [later(base, o.nextWeekFirst), base] : [base];
  for (const from of tries) {
    for (let i = 0; i < 7; i++) {
      const d = plus(from, i);
      if (o.end && d > o.end) break;
      if (days.has(planWeekday(d))) return d;
    }
  }
  return base;
}
