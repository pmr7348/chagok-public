import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { t } from "../../../lib/content.ts";
import { HOURS, dayOf, hourOf, weekdayShort } from "../../../lib/dates.ts";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { PlanBlock, type BlockData } from "../PlanBlock/index.tsx";
import { DayStack, stackRoom, type StripDay } from "../WeekStrip/index.tsx";

/** 끌어 놓는 자리 — 요일 × 줄 (hour null = 시간 미정 줄) */
type Spot = { date: string; hour: number | null };

/** 그 블록이 놓이는 줄 — 07~22 밖의 시각은 첫 줄 · 마지막 줄에 */
const lineOf = (time: string | null): number | null => {
  const h = hourOf(time);
  return h === null ? null : Math.min(Math.max(h, 7), 22);
};
const axis = (h: number) => t(h < 12 ? "common.time.axis-am" : "common.time.axis-pm", { h: h % 12 === 0 ? 12 : h % 12 });

/** 지금 시각 [시, 분] — 1분마다 */
function useNow(read: () => [number, number]) {
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setNow(read()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** 시간표 격자 — 시간 라벨 열 + 요일 열(tablet 7 · 8일 전환 주) 또는 하루 1열(mobile). 같은 요일 · 같은 줄의 블록은 위아래로 쌓고 줄이 늘어난다 (26.1) */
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
  nowTime,
  weekHasBlocks = true,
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
  pick?: { selectable: (date: string) => boolean; picked: string[]; onPick: (date: string) => void; testid: string; note?: (date: string) => string | null };
  legend?: ReactNode;
  /** tablet: 블록을 끌어 다른 요일 · 다른 시간 줄에 놓으면 부른다 (끌어 놓기가 기본 조작 · 탭 → 시트는 대체 경로). time undefined = 시간은 그대로 */
  onMoveBlock?: (b: BlockData, date: string, time?: string | null) => void;
  canMoveTo?: (b: BlockData, date: string) => boolean;
  /** 주간 계획 완성 (#11): play = 블록이 요일 순서로 차곡차곡 쌓이고 마지막 블록 위에 새싹이 돋는다 · done = 새싹만 정지 그림으로 남음 */
  celebrate?: "play" | "done" | null;
  /** 주간 계획 완성 새싹 (#11 · 25.3 week-plan 새싹 자리) — 요일 머리(week 모드)에서 이 날짜 열의 칸 더미 맨 위에 돋는다 */
  planSprout?: { date: string; play: boolean; delayMs: number } | null;
  /** 지금 시각 [시, 분] 을 읽는 함수 — 오늘 열에 현재 시각선 */
  nowTime: () => [number, number];
  weekHasBlocks?: boolean;
}) {
  const cols = days.length;
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; over: Spot | null } | null>(null);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const justDragged = useRef(false);
  const [nowH, nowM] = useNow(nowTime);
  const todayCol = days.findIndex((d) => d.date === today);
  const showNow = todayCol >= 0 && nowH >= 7 && nowH <= 22;

  const spotAt = (x: number, y: number): Spot | null => {
    for (const el of document.elementsFromPoint(x, y)) {
      const { cellDate, cellHour } = (el as HTMLElement).dataset ?? {};
      if (cellDate) return { date: cellDate, hour: cellHour ? Number(cellHour) : null };
    }
    return null;
  };
  /** 놓은 자리가 바꾸는 것 — 같은 줄이면 시간은 그대로(30분도 유지) · 다른 줄이면 그 정시 · 시간 미정 줄이면 비운다 */
  const dropOf = (b: BlockData, s: Spot): { date: string; time?: string | null } | null => {
    const sameLine = s.hour === lineOf(b.time);
    if (sameLine && s.date === b.date) return null;
    if (!(canMoveTo?.(b, s.date) ?? true)) return null;
    return { date: s.date, time: sameLine ? undefined : s.hour === null ? null : `${String(s.hour).padStart(2, "0")}:00` };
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
      setDrag({ id: b.id, dx, dy, over: spotAt(ev.clientX, ev.clientY) });
    };
    const up = (ev: globalThis.PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(null);
      if (!started) return;
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
      const over = ev.type === "pointerup" ? spotAt(ev.clientX, ev.clientY) : null;
      const drop = over ? dropOf(b, over) : null;
      if (drop) onMoveBlock(b, drop.date, drop.time);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const dragging = drag ? blocks.find((x) => x.id === drag.id) : undefined;
  const over = drag?.over && dragging && (canMoveTo?.(dragging, drag.over.date) ?? true) ? drag.over : null;

  // 쌓이는 순서 = 요일(왼쪽 → 오른쪽) → 위에서 아래. 간격은 전체 상한 1.2초 안에 들도록 줄인다 (design-rules 25.4: min(50, (1200 − 375 − 250) / max(N − 1, 1)))
  const placed = blocks
    .map((b) => ({ b, col: days.findIndex((d) => d.date === b.date), line: lineOf(b.time) }))
    .filter((x) => x.col >= 0)
    // 칸 안은 시간순 · 같으면 놓인 순 (받은 순서를 그대로 둔다)
    .sort((a, c) => a.col - c.col || (a.line ?? 0) - (c.line ?? 0) || (a.b.time ?? "").localeCompare(c.b.time ?? ""));
  const order = new Map(placed.map((x, i) => [x.b.id, i]));
  const gapK = Math.min(1, 575 / (Math.max(placed.length - 1, 1) * 50));

  // 빈 시간 접힘 (phone 하루 보기) — 블록 없는 시간 줄이 2줄 이상 이어지면 한 줄로. 오늘의 지금 시각 줄은 접지 않는다
  const used = new Set(placed.map((x) => x.line));
  const gaps: { from: number; to: number }[] = [];
  if (mode === "day") {
    let start: number | null = null;
    for (const h of [...HOURS, null]) {
      const empty = h !== null && !used.has(h) && !(showNow && h === nowH);
      if (empty && start === null) start = h;
      if (!empty && start !== null) {
        const to = h === null ? 22 : h - 1;
        if (to > start) gaps.push({ from: start, to });
        start = null;
      }
    }
  }

  // 줄(grid track) 만들기 — 접힌 시간 줄은 높이 0 으로 남겨 펼침 · 접힘이 이어진다
  const rowMin = mode === "week" ? "calc(var(--seed-dimension-x1) * 15)" : "var(--seed-dimension-x14)";
  const filled = `minmax(${rowMin}, auto)`;
  const tracks: string[] = [mode === "day" && !weekHasBlocks ? "calc(var(--seed-dimension-x1) * 11)" : filled];
  const rowOf = new Map<number, number>();
  const gapRows: { row: number; from: number; to: number; open: boolean }[] = [];
  const shownHours: number[] = [];
  for (const h of HOURS) {
    const gap = gaps.find((g) => h >= g.from && h <= g.to);
    if (gap && h === gap.from) {
      tracks.push("calc(var(--seed-dimension-x1) * 11)");
      gapRows.push({ row: tracks.length, ...gap, open: open.has(gap.from) });
    }
    const hidden = !!gap && !open.has(gap.from);
    tracks.push(hidden ? "0px" : used.has(h) ? filled : rowMin);
    rowOf.set(h, tracks.length);
    if (!hidden) shownHours.push(h);
  }
  const lines: (number | null)[] = [null, ...shownHours];
  const gridRow = (line: number | null) => (line === null ? 1 : rowOf.get(line)!);
  const toggleGap = (from: number) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (!next.delete(from)) next.add(from);
      return next;
    });

  return (
    <div className="week-grid-wrap" data-celebrate={celebrate === "play" ? "true" : undefined} >
      <div className="week-grid-scroll">
        <div className="week-grid" data-cols={cols} data-mode={mode}>
          {mode === "week" ? (
            <div className="wg-head" data-room={stackRoom(days)}>
              <span className="wg-cap">{t("common.strip.count-caption")}</span>
              {days.map((d) => {
                const note = pick?.note?.(d.date);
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
                    {pick && note ? <span className="wg-note">{note}</span> : null}
                  </>
                );
                const isToday = d.date === today;
                if (!pick) return <div key={d.date} className="wg-day" data-date={d.date} data-today={isToday}>{inner}</div>;
                const ok = pick.selectable(d.date);
                const on = pick.picked.includes(d.date);
                const dayLabel = d.planned > 0 ? t("common.strip.day-aria", { weekday: weekdayShort(d.weekday), total: d.planned, done: d.done }) : t("common.strip.day-aria-none", { weekday: weekdayShort(d.weekday) });
                const spoken = [dayLabel, note].filter(Boolean).join(", ");
                return (
                  <button
                    key={d.date}
                    type="button"
                    className="wg-day wg-pick"
                    data-date={d.date}
                    data-today={isToday}
                    data-on={on}
                    data-disabled={!ok}
                    aria-pressed={on}
                    aria-disabled={!ok}
                    aria-label={spoken}
                    data-testid={ok ? pick.testid : undefined}
                    onClick={() => (ok ? pick.onPick(d.date) : undefined)}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="wg-body" style={{ gridTemplateRows: tracks.join(" ") }}>
            {mode === "week" ? days.map((d, i) => (d.date === today ? <span key={d.date} className="wg-today" style={{ gridColumn: i + 2 }} /> : null)) : null}
            {mode === "week" && onMoveBlock
              ? days.map((d, i) => (
                  <span
                    key={`col-${d.date}`}
                    className="wg-col"
                    data-today={d.date === today}
                    data-drop={drag && dragging ? (drag.over?.date === d.date ? (canMoveTo?.(dragging, d.date) ?? true ? "ok" : "no") : canMoveTo?.(dragging, d.date) ?? true ? "can" : undefined) : undefined}
                    style={{ gridColumn: i + 2, gridRow: "1 / -1" }}
                  />
                ))
              : null}
            {lines.map((h) => (
              <span key={h ?? "unset"} className="wg-row">
                {h === null ? (
                  <>
                    <span className="wg-lbl wg-unset" style={{ gridRow: 1 }} data-drop={over && over.hour === null ? true : undefined}>{timeUnsetLabel}</span>
                    <span className="wg-ln wg-ln-unset" style={{ gridRow: 1 }} />
                  </>
                ) : (
                  <>
                    <span className="wg-lbl num" style={{ gridRow: gridRow(h) }} data-drop={over?.hour === h ? true : undefined}>{axis(h)}</span>
                    <span className="wg-ln" style={{ gridRow: gridRow(h) }} />
                  </>
                )}
              </span>
            ))}
            {gapRows.map((g) => {
              const range = { start: axis(g.from), end: axis(g.to + 1) };
              return (
                <button
                  key={`gap-${g.from}`}
                  type="button"
                  className="wg-gap"
                  style={{ gridRow: g.row }}
                  aria-expanded={g.open}
                  aria-label={g.open ? undefined : t("screens.week-plan.default.empty-range-aria", range)}
                  onClick={() => toggleGap(g.from)}
                  data-testid="empty-hours-row"
                >
                  <span>
                    <span className="num">{g.open ? t("screens.week-plan.default.empty-range-collapse") : t("screens.week-plan.default.empty-range", range)}</span>
                    <GlyphIcon name="next" size={16} className={g.open ? "rot-up" : "rot-down"} />
                  </span>
                </button>
              );
            })}
            {showNow ? (
              <span className="wg-now" style={{ gridColumn: todayCol + 2, gridRow: gridRow(nowH) }} aria-hidden="true">
                <i style={{ top: `${(nowM / 60) * 100}%` }} />
              </span>
            ) : null}
            {days.map((d, col) =>
              lines.map((h) => {
                const inCell = placed.filter((x) => x.col === col && x.line === h);
                // tablet 끌어 놓기는 빈 칸도 놓을 자리가 된다
                if (!inCell.length && !onMoveBlock) return null;
                return (
                  <div
                    key={`${d.date}-${h ?? "unset"}`}
                    className="wg-cell"
                    style={{ gridColumn: col + 2, gridRow: gridRow(h) }}
                    data-n={inCell.length}
                    data-cell-date={d.date}
                    data-cell-hour={h ?? ""}
                    data-drop={over && over.date === d.date && over.hour === h ? true : undefined}
                  >
                    {inCell.map(({ b }) => (
                      <PlanBlock key={b.id} order={(order.get(b.id) ?? 0) * gapK} block={b} narrow={mode === "week"} fresh={freshIds?.has(b.id)} ariaLabel={blockLabel(b)}
                        onOpen={() => {
                          if (!justDragged.current) onOpenBlock(b);
                        }}
                        drag={mode === "week" && onMoveBlock && b.state === "planned" && b.date >= today ? { onPointerDown: startDrag(b), offset: drag?.id === b.id ? { dx: drag.dx, dy: drag.dy } : null } : undefined}
                      />
                    ))}
                  </div>
                );
              }),
            )}
          </div>
        </div>
      </div>
      {legend}
    </div>
  );
}
