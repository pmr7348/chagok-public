import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { weekdayShort, dayOf, type Weekday } from "../../../lib/dates.ts";
import { t } from "../../../lib/content.ts";
import { SproutGrowth } from "../SproutGrowth/index.tsx";

export type Cell = { goal: number; state: "done" | "planned" | "missed" };
export type StripDay = { date: string; weekday: Weekday; planned: number; done: number; cells: Cell[] };

const RANK = { done: 0, planned: 1, missed: 2 } as const;
const MAX = 5;

/** 숫자 줄과 가장 높은 칸 더미 사이 최소 간격 계산용 값 — 가장 높은 더미의 칸 수 구간: 「3」(3칸 이하 · 원래 간격으로 충분) · 「4」 · 「5」 · 「more」(5 초과 · 4칸 + 「+n」 한 칸) */
export function stackRoom(days: { cells: Cell[] }[]): "3" | "4" | "5" | "more" {
  const most = days.reduce((m, d) => Math.max(m, d.cells.length), 0);
  return most > MAX ? "more" : most >= 5 ? "5" : most === 4 ? "4" : "3";
}

/** 칸 쌓기 — 하루에 놓인 칸이 아래에서 위로 쌓인다 (채움 = 완료 · 테두리 = 배치 · 경고 점선 = 놓침). 영역 높이는 칸 5개 분 고정
 *  sprout: week-plan 주간 계획 완성(#11) — 맨 위 칸 바로 위(아래 끝 x1 띄움)에 새싹이 돋는다. 칸 더미의 맨 위 칸 뒤에 흐름대로 놓여 칸 수가 달라도 따라간다.
 *  크기는 숫자 줄 ~ 맨 위 칸 윗면 빈 공간이 x8 + x1 이상이면 x8 · 아니면 x6 (design-rules 25.3 week-plan 새싹 자리) */
export function DayStack({ cells, size, style, sprout }: { cells: Cell[]; size: "m" | "s"; style?: CSSProperties; sprout?: { play: boolean; delayMs: number } }) {
  const sorted = [...cells].sort((a, b) => RANK[a.state] - RANK[b.state]);
  const shown = sorted.length > MAX ? sorted.slice(0, MAX - 1) : sorted;
  const spRef = useRef<HTMLSpanElement>(null);
  const [spSize, setSpSize] = useState<"x8" | "x6">("x8");
  useLayoutEffect(() => {
    const sp = spRef.current;
    if (!sp) return;
    const top = sp.previousElementSibling as HTMLElement | null;
    const cnt = sp.parentElement?.parentElement?.querySelector<HTMLElement>(":scope > .cnt");
    if (!top || !cnt) return;
    const x = (n: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--seed-dimension-${n}`)) || 0;
    const room = top.getBoundingClientRect().top - cnt.getBoundingClientRect().bottom;
    const next = room >= x("x8") + x("x1") ? "x8" : "x6";
    if (next !== spSize) setSpSize(next);
  });
  return (
    <span className={`stack stack-${size}`} aria-hidden="true" style={style}>
      {shown.map((c, i) => (
        <i key={i} className={`cell g-${c.goal}`} data-state={c.state} />
      ))}
      {sorted.length > MAX ? <b className="more" data-n={sorted.length - (MAX - 1)} /> : null}
      {sprout && sorted.length > 0 ? (
        <span ref={spRef} className="stack-sprout" data-size={spSize}>
          <SproutGrowth stage={2} mode="quick" play={sprout.play} size="x8" delayMs={sprout.delayMs} />
        </span>
      ) : null}
    </span>
  );
}

/** 요일 띠 — 요일 · 개수 n/m · 칸 쌓기. 오늘 열은 옅은 면 */
export function WeekStrip({
  days,
  today,
  selected,
  size = "m",
  onSelect,
  showDate = false,
  sprout,
  planSprout,
  room = false,
}: {
  days: StripDay[];
  today: string;
  selected?: string;
  size?: "m" | "s";
  onSelect?: (date: string) => void;
  showDate?: boolean;
  /** today 화면에서만 — 모든 열에 새싹 머리 칸(x8)을 예약하고 그 날짜 열에만 새싹(stage2)을 둔다 (#8). show=false 면 투명 */
  sprout?: { date: string; show: boolean; play: boolean; delayMs?: number };
  /** week-plan 주간 계획 완성 새싹 (#11) — 이 날짜 열의 칸 더미 맨 위에 돋는다 */
  planSprout?: { date: string; play: boolean; delayMs: number } | null;
  /** week-plan — 숫자 줄과 가장 높은 칸 더미 사이 최소 간격 28 을 늘 보장한다 (새싹이 있든 없든 같은 높이) */
  room?: boolean;
}) {
  return (
    <div className="week-strip-wrap">
    <p className="strip-cap">{t("common.strip.count-caption")}</p>
    <div className={`week-strip week-strip-${size}`} data-room={room ? stackRoom(days) : undefined}>
      {days.map((d) => {
        const inner = (
          <>
            <small>{weekdayShort(d.weekday)}</small>
            {showDate ? <span className="num dnum">{dayOf(d.date)}</span> : null}
            <span className="num cnt" data-zero={d.planned === 0 && d.done === 0}>
              {d.done}
              <i className="slash" />
              {d.planned}
            </span>
            {sprout ? (
              <span className="sprout-slot" aria-hidden="true">
                {d.date === sprout.date ? <SproutGrowth stage={2} play={sprout.play} hidden={!sprout.show} size="x8" delayMs={sprout.delayMs} /> : null}
              </span>
            ) : null}
            <DayStack cells={d.cells} size={size} sprout={planSprout && planSprout.date === d.date ? planSprout : undefined} />
          </>
        );
        const cls = "wday";
        const aria = d.planned > 0 ? t("common.strip.day-aria", { weekday: weekdayShort(d.weekday), total: d.planned, done: d.done }) : t("common.strip.day-aria-none", { weekday: weekdayShort(d.weekday) });
        const cur = d.date === today ? "date" : undefined;
        if (!onSelect)
          return (
            <div key={d.date} className={cls} data-date={d.date} aria-current={cur} role="group" aria-label={aria}>
              {inner}
            </div>
          );
        return (
          <button
            key={d.date}
            type="button"
            className={cls}
            data-date={d.date}
            aria-current={cur}
            aria-pressed={selected === d.date}
            aria-label={aria}
            data-testid={d.date < today ? "past-day-tab" : d.date > today ? "future-day-tab" : "today-tab"}
            onClick={() => onSelect(d.date)}
          >
            {inner}
          </button>
        );
      })}
    </div>
    </div>
  );
}
