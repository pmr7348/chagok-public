import { addDays, dayOf, weekdayOrder, weekdayShort, weekdayOf } from "../../../lib/dates.ts";
import type { Cell } from "../WeekStrip/index.tsx";

export type MonthDay = { cells: Cell[] };

/** 한 달 달력 — 날짜마다 배치 · 완료 · 놓침 점(목표 색, 최대 3개 + 개수). 주간 격자의 달 버전 */
export function MonthGrid({
  month,
  days,
  today,
  selected,
  onSelect,
  cellLabel,
  moreLabel,
  moreAria,
}: {
  month: string;
  days: Record<string, MonthDay>;
  today: string;
  selected?: string;
  onSelect: (date: string) => void;
  cellLabel: (date: string, n: number) => string;
  /** 3개를 넘는 날의 「+n」 · 낭독용 */
  moreLabel: (n: number) => string;
  moreAria: (n: number) => string;
}) {
  const first = `${month}-01`;
  const order = weekdayOrder();
  const lead = order.indexOf(weekdayOf(first));
  const start = addDays(first, -lead);
  const total = Math.ceil((lead + new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate()) / 7) * 7;
  const dates = Array.from({ length: total }, (_, i) => addDays(start, i));
  return (
    <div className="month-grid" role="grid">
      <div className="mg-head" role="row">
        {order.map((w) => (
          <small key={w} role="columnheader">{weekdayShort(w)}</small>
        ))}
      </div>
      <div className="mg-body">
        {dates.map((d) => {
          const inMonth = d.slice(0, 7) === month;
          const cells = days[d]?.cells ?? [];
          const shown = cells.slice(0, 3);
          return (
            <button
              key={d}
              type="button"
              role="gridcell"
              className="mg-cell"
              data-out={!inMonth}
              data-today={d === today}
              data-selected={selected === d}
              aria-label={cellLabel(d, cells.length)}
              data-testid={inMonth ? "month-date-cell" : undefined}
              disabled={!inMonth}
              onClick={() => onSelect(d)}
            >
              <b className="num">{dayOf(d)}</b>
              <span className="mg-dots">
                {shown.map((c, i) => (
                  <i key={i} className={`cell g-${c.goal}`} data-state={c.state} aria-hidden="true" />
                ))}
                {cells.length > 3 ? <em className="mg-more num" role="img" aria-label={moreAria(cells.length - 3)}>{moreLabel(cells.length - 3)}</em> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
