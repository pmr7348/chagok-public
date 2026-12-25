import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { t } from "../../../lib/content.ts";
import { HOURS, dayOf, hourOf, weekdayShort } from "../../../lib/dates.ts";
import { PlanBlock, type BlockData } from "../PlanBlock/index.tsx";
import { DayStack, stackRoom, type StripDay } from "../WeekStrip/index.tsx";

/** 시간표 격자 — 시간 라벨 열 + 요일 열(tablet 7 · 8일 전환 주는 가로 스크롤) 또는 하루 1열(mobile) */
export function WeekGrid({
  days,
  blocks,
  today,
  mode,
  timeUnsetLabel,
  blockLabel,
  onOpenBlock,
  freshIds,
  pick,
  legend,
  onMoveBlock,
  canMoveTo,
  celebrate = null,
  planSprout,
}: {
  days: StripDay[];
  blocks: BlockData[];
  today: string;
  mode: "week" | "day";
  timeUnsetLabel: string;
  blockLabel: (b: BlockData) => string;
  onOpenBlock: (b: BlockData) => void;
  freshIds?: Set<string>;
  /** 시트가 열려 있는 동안 요일 열 머리를 고르는 칸으로 바꾼다 (tablet) */
  pick?: { selectable: (date: string) => boolean; picked: string[]; onPick: (date: string) => void; testid: string };
  legend?: ReactNode;
  /** tablet: 블록을 끌어 다른 요일 열에 놓으면 부른다 (끌어 놓기가 기본 조작 · 탭 → 시트는 대체 경로) */
  onMoveBlock?: (b: BlockData, date: string) => void;
  canMoveTo?: (b: BlockData, date: string) => boolean;
  /** 주간 계획 완성 (#11): play = 블록이 요일 순서로 차곡차곡 쌓이고 마지막 블록 위에 새싹이 돋는다 · done = 새싹만 정지 그림으로 남음 */
  celebrate?: "play" | "done" | null;
  /** 주간 계획 완성 새싹 (#11 · 25.3 week-plan 새싹 자리) — 요일 머리(week 모드)에서 이 날짜 열의 칸 더미 맨 위에 돋는다. 칸 더미와 숫자 줄 사이 최소 간격(28)도 이 값이 있으면 보장한다 */
  planSprout?: { date: string; play: boolean; delayMs: number } | null;
}) {
  const cols = days.length;
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; over: string | null } | null>(null);
  const justDragged = useRef(false);
  const dateAt = (x: number, y: number) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const d = (el as HTMLElement).dataset?.colDate;
      if (d) return d;
    }
    return null;
  };
  const startDrag = (b: BlockData) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !onMoveBlock) return;
    const sx = e.clientX;
    const sy = e.clientY;
    let started = false;
    const move = (ev: globalThis.PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!started && Math.hypot(dx, dy) < 6) return;
      started = true;
      setDrag({ id: b.id, dx, dy, over: dateAt(ev.clientX, ev.clientY) });
    };
    const up = (ev: globalThis.PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(null);
      if (!started) return;
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
      const over = ev.type === "pointerup" ? dateAt(ev.clientX, ev.clientY) : null;
      if (over && over !== b.date && (canMoveTo?.(b, over) ?? true)) onMoveBlock(b, over);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const dragging = drag ? blocks.find((x) => x.id === drag.id) : undefined;
  // 쌓이는 순서 = 요일(왼쪽 → 오른쪽) → 위에서 아래. 간격은 전체 상한 1.2초 안에 들도록 줄인다 (design-rules 25.4: min(50, (1200 − 375 − 250) / max(N − 1, 1)))
  const placed = blocks
    .map((b) => {
      const col = days.findIndex((d) => d.date === b.date);
      const h = hourOf(b.time);
      return { b, col, row: h === null ? 1 : Math.min(Math.max(h, 7), 22) - 7 + 2 };
    })
    .filter((x) => x.col >= 0)
    .sort((a, c) => a.col - c.col || a.row - c.row);
  const order = new Map(placed.map((x, i) => [x.b.id, i]));
  const gapK = Math.min(1, 575 / (Math.max(placed.length - 1, 1) * 50));
  return (
    <div className="week-grid-wrap" data-celebrate={celebrate === "play" ? "true" : undefined} >
      <div className="week-grid-scroll">
        <div className="week-grid" data-cols={cols} data-mode={mode}>
          {mode === "week" ? (
            <div className="wg-head" data-room={stackRoom(days)}>
              <span className="wg-cap">{t("common.strip.count-caption")}</span>
              {days.map((d) => {
                const inner = (
                  <>
                    <small>{weekdayShort(d.weekday)}</small>
                    <b className="num">{dayOf(d.date)}</b>
                    <span className="num cnt">
                      {d.done}
                      <i className="slash" />
                      {d.planned}
                    </span>
                    <DayStack cells={d.cells} size="s" sprout={planSprout && planSprout.date === d.date ? planSprout : undefined} />
                  </>
                );
                const isToday = d.date === today;
                if (!pick) return <div key={d.date} className="wg-day" data-today={isToday}>{inner}</div>;
                const ok = pick.selectable(d.date);
                const on = pick.picked.includes(d.date);
                return (
                  <button
                    key={d.date}
                    type="button"
                    className="wg-day wg-pick"
                    data-today={isToday}
                    data-on={on}
                    data-disabled={!ok}
                    aria-pressed={on}
                    aria-disabled={!ok}
                    aria-label={d.planned > 0 ? t("common.strip.day-aria", { weekday: weekdayShort(d.weekday), total: d.planned, done: d.done }) : t("common.strip.day-aria-none", { weekday: weekdayShort(d.weekday) })}
                    data-testid={ok ? pick.testid : undefined}
                    onClick={() => (ok ? pick.onPick(d.date) : undefined)}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="wg-body">
            {mode === "week" ? days.map((d, i) => (d.date === today ? <span key={d.date} className="wg-today" style={{ gridColumn: i + 2 }} /> : null)) : null}
            {mode === "week" && onMoveBlock
              ? days.map((d, i) => (
                  <span
                    key={`col-${d.date}`}
                    className="wg-col"
                    data-col-date={d.date}
                    data-today={d.date === today}
                    data-drop={drag && dragging ? (drag.over === d.date ? (canMoveTo?.(dragging, d.date) ?? true ? "ok" : "no") : canMoveTo?.(dragging, d.date) ?? true ? "can" : undefined) : undefined}
                    style={{ gridColumn: i + 2, gridRow: `1 / span ${HOURS.length + 1}` }}
                  />
                ))
              : null}
            <span className="wg-lbl wg-unset" style={{ gridRow: 1 }}>{timeUnsetLabel}</span>
            <span className="wg-ln wg-ln-unset" style={{ gridRow: 1 }} />
            {HOURS.map((h, i) => (
              <span key={h} className="wg-row">
                <span className="wg-lbl num" style={{ gridRow: i + 2 }}>{t(h < 12 ? "common.time.axis-am" : "common.time.axis-pm", { h: h % 12 === 0 ? 12 : h % 12 })}</span>
                <span className="wg-ln" style={{ gridRow: i + 2 }} />
              </span>
            ))}
            {(() => {
              // 같은 요일 · 같은 시각 칸에 블록이 둘 이상이면 비스듬히 겹쳐 쌓아 둘 다 보이게 한다 (rv-49)
              const seen = new Map<string, number>();
              return blocks.map((b) => {
              const col = days.findIndex((d) => d.date === b.date);
              if (col < 0) return null;
              const h = hourOf(b.time);
              const row = h === null ? 1 : Math.min(Math.max(h, 7), 22) - 7 + 2;
              const slot = `${col}:${row}`;
              const stack = seen.get(slot) ?? 0;
              seen.set(slot, stack + 1);
              return (
                <PlanBlock key={b.id} order={(order.get(b.id) ?? 0) * gapK} block={b} column={col + 2} row={row} stack={mode === "week" ? stack : 0} narrow={mode === "week"} fresh={freshIds?.has(b.id)} ariaLabel={blockLabel(b)}
                  onOpen={() => {
                    if (!justDragged.current) onOpenBlock(b);
                  }}
                  drag={mode === "week" && onMoveBlock && b.state !== "done" ? { onPointerDown: startDrag(b), offset: drag?.id === b.id ? { dx: drag.dx, dy: drag.dy } : null } : undefined}
                />
              );
              });
            })()}
          </div>
        </div>
      </div>
      {legend}
    </div>
  );
}
