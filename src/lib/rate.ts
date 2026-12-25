import { t } from "./content.ts";
/** 달성률 계산 — 한 곳 (design-rules 7-1). 달성률 % = round(완료 수 ÷ 예정(배치) 수 × 100). 예정 0 이면 null (0% 로 보이지 않게 — 화면은 common.rate-none.* 로 그린다).
 *  화면이 보여 주는 n/m 과 % 는 모두 같은 {done, total} 에서 나온다. 기간만 화면마다 다르다. */
export type Tally = { done: number; total: number };

export type Rate = number | null;
export const percent = (done: number, total: number): Rate => (total > 0 ? Math.round((done / total) * 100) : null);
export const rateOf = (t: Tally): Rate => percent(t.done, t.total);

/** 달성률 옆 글 — 예정 0(null)이면 「{period} 예정 없음」, 아니면 호출한 화면의 문구 */
export const rateText = (rate: Rate, period: string, make: (n: number) => string): string => (rate === null ? t("common.rate-none.label", { period }) : make(rate));
/** 링 낭독 — 예정 0 이면 이름이 있으면 rate-none.aria · 없으면 rate-none.aria-total */
export const rateAriaText = (rate: Rate, period: string, name: string | undefined, make: (n: number) => string): string =>
  rate === null ? (name ? t("common.rate-none.aria", { name, period }) : t("common.rate-none.aria-total", { period })) : make(rate);

type WithState = { state: string };
/** 칸(블록) 목록 → {완료, 예정}. 예정 = 배치한 칸 전부 */
export const tallyOf = (cells: WithState[]): Tally => ({ done: cells.filter((c) => c.state === "done").length, total: cells.length });
export const sumTally = (list: Tally[]): Tally => list.reduce((a, t) => ({ done: a.done + t.done, total: a.total + t.total }), { done: 0, total: 0 });
