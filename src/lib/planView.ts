// 주간 계획 · 월간 보기에서 마지막으로 본 자리 (QA B-06 · B-20) — 주소(?week= · ?month= · ?date=)에 두고,
// 탭으로 돌아올 때는 같은 세션에서 마지막으로 본 것을 연다. 새로 열면(새 세션) 이번 주 · 이번 달부터.
import { TODAY, addDays, weekStart } from "./dates.ts";
import { getLastPlanView } from "./session.ts";

export const planView: { week: string | null; month: string | null; date: string | null } = { week: null, month: null, date: null };

/** 지금 주소의 쿼리만 바꾼다 (기록 칸은 늘리지 않는다) */
export function writeParams(params: Record<string, string | null>) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v === null) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  if (url.search !== location.search) history.replaceState(history.state, "", url.pathname + url.search);
}

/** 그 주가 속한 달 (주 이름과 같은 기준 — 4번째 날) */
export const monthOfWeek = (start: string) => addDays(start, 3).slice(0, 7);

export const weekPath = (week: string | null) => (week ? `/week-plan?week=${week}` : "/week-plan");
export const monthPath = (month: string | null) => (month && month !== TODAY.slice(0, 7) ? `/month-view?month=${month}` : "/month-view");

/** [주간 계획] 탭이 여는 주소 — 마지막 보기(주 · 월)의 마지막으로 본 자리 */
export const planTabPath = () => (getLastPlanView() === "month" ? monthPath(planView.month) : weekPath(planView.week));

/** 월 → 주 전환: 고른 날의 주 → 보고 있던 주 → 이번 달이면 이번 주 → 그 달 첫 주 */
export function weekForMonth(month: string, picked: string | null): string | null {
  const thisWeek = weekStart(TODAY);
  const target =
    picked && picked.slice(0, 7) === month
      ? weekStart(picked)
      : planView.week && monthOfWeek(planView.week) === month
        ? planView.week
        : month === TODAY.slice(0, 7)
          ? thisWeek
          : weekStart(`${month}-04`);
  return target === thisWeek ? null : target;
}
