import { focusHeadingSoon, focusSelectorSoon } from "../../lib/focus.ts";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton, Icon, SegmentedControl } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { TODAY, nextWeekStart, prevWeekStart, range, weekEnd, weekLabel, weekStart, weekdayChar } from "../../lib/dates.ts";
import { GridLegend } from "../../lib/legend.tsx";
import { navigate, useLocation } from "../../lib/router.tsx";
import { setLastPlanView } from "../../lib/session.ts";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { fmtTime } from "../../lib/timeFormat.ts";
import { TimeField } from "../../lib/timeField.tsx";
import { useToast } from "../../lib/toast.tsx";
import { tokenMs, useSwap } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { PlaceSheetPanel } from "../../components/custom/PlaceSheetPanel/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { TrayItem, type TrayEntry } from "../../components/custom/TrayItem/index.tsx";
import { WeekGrid } from "../../components/custom/WeekGrid/index.tsx";
import { WeekStrip, type StripDay } from "../../components/custom/WeekStrip/index.tsx";
import type { BlockData } from "../../components/custom/PlanBlock/index.tsx";

type PlanData = {
  today: string;
  weekStart: string;
  days: StripDay[];
  blocks: BlockData[];
  tray: TrayEntry[];
  planConfirmed: boolean;
  mode: "default" | "fresh-week" | "auto-only" | "empty";
  daysLeft: number;
  autoCount: number;
};

type Sheetish = { kind: "place"; tray: TrayEntry } | { kind: "edit"; block: BlockData } | null;

const recount = (days: StripDay[], blocks: BlockData[]): StripDay[] =>
  days.map((d) => {
    const cells = blocks.filter((b) => b.date === d.date).map((b) => ({ goal: b.n, state: b.state }));
    return { ...d, cells, planned: cells.length, done: cells.filter((c) => c.state === "done").length };
  });

/** tablet 칸을 닫으면 그 칸을 연 트레이 항목 · 블록으로 초점을 돌려준다 (wk-60) */
function returnFocus(s: Sheetish) {
  if (!s) return;
  focusSelectorSoon(s.kind === "place" ? `[data-tray-id="${s.tray.id}"] .tray-go` : `[data-block-id="${s.block.id}"]`);
}

export default function WeekPlanScreen() {
  const loc = useLocation();
  const [anchor, setAnchor] = useState<string | null>(loc.params.get("week"));
  const q = useFetch<PlanData>(anchor ? `/api/week-plan?week=${anchor}` : "/api/week-plan");
  const toast = useToast();
  const tablet = useIsTablet();
  const [sheet, setSheet] = useState<Sheetish>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [day, setDay] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const [mTimeOpen, setMTimeOpen] = useState(false);
  const [mTime, setMTime] = useState("");
  // 뒤로 가기 · ESC · 바깥 누름으로 닫은 놓기 시트의 칸 — 같은 칸을 다시 열면 고른 날 · 시간을 그대로 둔다 (rv-19)
  const keptTray = useRef<string | null>(null);
  const data = q.data;
  // #11 주간 계획 완성 — 확정 성공 직후 격자의 블록이 차곡차곡 쌓이고 새싹이 돋는다. 다른 편집 · 주 이동이면 사라진다
  const [celebrate, setCelebrate] = useState<"play" | "done" | null>(null);
  // #12 주 넘기기 — 바뀐 내용 영역(요일 띠 · 트레이 · 격자)이 넘긴 방향 옆에서 들어온다. 머리 · 주 칩 · 화살표는 안 움직인다
  useSwap(data?.weekStart ?? null, () => document.querySelector(".wp"));

  useEffect(() => {
    setLastPlanView("week");
  }, []);
  useEffect(() => {
    setCelebrate(null);
    keptTray.current = null;
    setSheet(null);
    setPicked([]);
    setLimitHit(false);
  }, [anchor]);
  useEffect(() => {
    if (sheet) setCelebrate(null);
  }, [sheet]);
  // 놓기 · 수정 칸이 열려 있으면 ESC 로 닫고 트레이로 돌아간다 (tablet)
  useEffect(() => {
    if (!sheet || !tablet) return;
    const on = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sheet.kind === "place") keptTray.current = sheet.tray.id;
      setSheet(null);
      returnFocus(sheet);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [sheet, tablet]);

  const k = data?.mode === "fresh-week" ? "fresh-week" : data?.mode === "auto-only" ? "auto-only" : "default";
  const tk = (name: string, params?: Record<string, string | number>) => {
    const own = `screens.week-plan.${k}.${name}`;
    return t(has(own) ? own : `screens.week-plan.default.${name}`, params);
  };

  const dates = useMemo(() => (data ? data.days.map((d) => d.date) : []), [data]);
  const currentWeek = data ? data.weekStart === weekStart(data.today) : true;
  const selectedDay = day && dates.includes(day) ? day : data && dates.includes(data.today) ? data.today : dates[0];

  if (q.error) {
    return (
      <AppShell current="week-plan" title={t("screens.week-plan.default.screen-title")}>
        <SkeletonScreen title={t("screens.week-plan.default.screen-title")}><ErrorState screen="week-plan" onRetry={q.reload} /></SkeletonScreen>
      </AppShell>
    );
  }
  if (!data) {
    return (
      <AppShell current="week-plan" wide title={t("screens.week-plan.default.screen-title")}>
        <SkeletonScreen title={t("screens.week-plan.default.screen-title")}><SkeletonRows label={t("screens.week-plan.loading.label")} panels={[2, "grid"]} className="sk-plan" /></SkeletonScreen>
      </AppShell>
    );
  }
  if (data.mode === "empty") {
    return (
      <AppShell current="week-plan" title={t("screens.week-plan.default.screen-title")}>
        <SkeletonScreen title={t("screens.week-plan.default.screen-title")}>
        <div className="td-state">
          <StateArt
            kind="empty"
            asset="hero-calendar"
            title={t("screens.week-plan.empty.state-title")}
            description={t("screens.week-plan.empty.state-desc")}
            action={
              <BrandActionButton size="large" onClick={() => navigate("/goal-list")} data-testid="go-add-checklist-button">
                {t("screens.week-plan.empty.go-add-checklist")}
              </BrandActionButton>
            }
          />
        </div>
        </SkeletonScreen>
      </AppShell>
    );
  }

  const ws = data.weekStart;
  const maxPick = (e: TrayEntry) => Math.min(e.total - e.placed, data.daysLeft);
  const selectable = (d: string) => d >= data.today;
  const mutate = (fn: (p: PlanData) => PlanData) => {
    setCelebrate(null);
    q.set(fn);
  };

  const isPastWeek = ws < weekStart(data.today);
  const togglePick = (d: string) => {
    if (sheet?.kind !== "place") return;
    if (picked.includes(d)) {
      setPicked((cur) => cur.filter((x) => x !== d));
      setLimitHit(false);
      return;
    }
    // 상한을 넘기면 말없이 풀지 않고 이유와 푸는 길을 보인다 (wk-17)
    if (picked.length >= maxPick(sheet.tray)) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    setPicked((cur) => [...cur, d]);
  };
  const closeSheet = () => {
    keptTray.current = null;
    returnFocus(sheet);
    setSheet(null);
    setPicked([]);
    setLimitHit(false);
  };

  const place = (entry: TrayEntry, time: string | null, dts: string[]) => {
    const before = data;
    const slot = time ? `${time.slice(0, 5)}` : "20:00";
    const added: BlockData[] = dts.map((d, i) => ({
      id: `new-${entry.id}-${d}-${i}`,
      item: entry.item,
      name: entry.name,
      n: entry.n,
      category: entry.category,
      sampleId: entry.sampleId,
      date: d,
      time: slot,
      len: 1,
      state: "planned",
    }));
    mutate((p) => {
      const blocks = [...p.blocks, ...added];
      const tray = p.tray.map((x) => (x.id === entry.id ? { ...x, placed: x.placed + dts.length } : x)).filter((x) => x.placed < x.total);
      return { ...p, blocks, tray, days: recount(p.days, blocks) };
    });
    setFresh(new Set(added.map((b) => b.id)));
    closeSheet();
    setMTimeOpen(false);
    setMTime("");
    // 저장이 끝난 뒤에 성공을 알린다 — 실패하면 성공 문구 없이 화면을 되돌린다 (wk-14)
    send("POST", "/api/week-plan/place", { tray: entry.id, item: entry.item, dates: dts, time, week: ws })
      .then((res) => {
        const ids = (res as { ids?: string[] } | null)?.ids ?? [];
        const remap = new Map(added.map((b, i) => [b.id, ids[i] ?? b.id]));
        mutate((p) => ({ ...p, blocks: p.blocks.map((b) => (remap.has(b.id) ? { ...b, id: remap.get(b.id)! } : b)) }));
        setFresh(new Set(ids));
        toast.show({
          message: dts.length === 1 ? t(`screens.week-plan.${k}.placed-toast`, { weekday: weekdayChar(dts[0]) }) : t(`screens.week-plan.${k}.placed-toast-multi`, { n: dts.length }),
          action: {
            label: t("common.action.undo"),
            onClick: () => {
              void ids
                .reduce((p, id) => p.then(() => send("POST", "/api/week-plan/unplace", { block: id, item: entry.item, week: ws, tray: entry.id }).then(() => undefined)), Promise.resolve())
                .catch(() => undefined)
                .finally(() => {
                  setFresh(new Set());
                  q.reload();
                });
            },
          },
          testid: "placed-toast",
        });
      })
      .catch(() => {
        q.set(before);
        setFresh(new Set());
        toast.saveFailed(() => place(entry, time, dts));
      });
  };

  const move = (b: BlockData, to: string) => {
    const from = b.date;
    const before = data;
    mutate((p) => {
      const blocks = p.blocks.map((x) => (x.id === b.id ? { ...x, date: to } : x));
      return { ...p, blocks, days: recount(p.days, blocks) };
    });
    setFresh(new Set([b.id]));
    setSheet(null);
    send("POST", "/api/week-plan/move", { block: b.id, date: to })
      .then(() =>
        toast.show({
          message: t("screens.week-plan.default.moved-toast", { weekday: weekdayChar(to) }),
          action: {
            label: t("common.action.undo"),
            onClick: () => {
              mutate((p) => {
                const blocks = p.blocks.map((x) => (x.id === b.id ? { ...x, date: from } : x));
                return { ...p, blocks, days: recount(p.days, blocks) };
              });
              send("POST", "/api/week-plan/move", { block: b.id, date: from, undo: true }).catch(() => q.reload());
            },
          },
          testid: "moved-toast",
        }),
      )
      .catch(() => {
        q.set(before);
        toast.saveFailed(() => move(b, to));
      });
  };

  const unplace = (b: BlockData) => {
    const before = data;
    mutate((p) => {
      const blocks = p.blocks.filter((x) => x.id !== b.id);
      return { ...p, blocks, days: recount(p.days, blocks) };
    });
    setSheet(null);
    send("POST", "/api/week-plan/unplace", { block: b.id, item: b.item, week: ws })
      .then(() => {
        q.reload(); // 트레이에 돌아온 항목을 함께 보인다
        toast.show({
          message: t("screens.week-plan.default.unplaced-toast"),
          action: {
            label: t("common.action.undo"),
            onClick: () => void send("POST", "/api/week-plan/unplace", { block: b.id, item: b.item, week: ws, undo: true }).finally(q.reload),
          },
          testid: "unplaced-toast",
        });
      })
      .catch(() => {
        q.set(before);
        toast.saveFailed(() => unplace(b));
      });
  };

  const confirmPlan = () => {
    const before = data;
    mutate((p) => ({ ...p, planConfirmed: true }));
    send("POST", "/api/week-plan/confirm", { week: ws })
      .then(() => {
        setCelebrate("play");
        window.setTimeout(() => setCelebrate((c) => (c === "play" ? "done" : c)), tokenMs("d6") * 5);
        toast.show({ message: t("screens.week-plan.auto-only.plan-confirmed-toast"), testid: "plan-confirmed-toast" });
      })
      .catch(() => {
        q.set(before);
        toast.saveFailed(confirmPlan);
      });
  };

  const showConfirm = data.tray.length === 0 && ws >= weekStart(data.today);
  const confirmBlock = showConfirm ? (
    <div className="wp-confirm">
      <p className="sec-sub">{t("screens.week-plan.auto-only.auto-only-note", { n: data.autoCount || data.blocks.length })}</p>
      {data.planConfirmed ? (
        <>
          <BrandActionButton size="large" disabled data-testid="confirm-plan-button">
            {t("screens.week-plan.auto-only.confirm-plan-done")}
          </BrandActionButton>
          <p className="reason" data-testid="disabled-reason">{t("screens.week-plan.auto-only.confirm-plan-done-reason", { week: weekLabel(ws) })}</p>
        </>
      ) : (
        <BrandActionButton size="large" onClick={confirmPlan} data-testid="confirm-plan-button">
          {t(currentWeek ? "screens.week-plan.auto-only.confirm-plan-button" : "screens.week-plan.auto-only.confirm-plan-button-next")}
        </BrandActionButton>
      )}
    </div>
  ) : null;

  const trayList = (
    <div className="tray-list">
      {data.tray.map((e) => (
        <TrayItem
          key={e.id}
          entry={e}
          countLabel={tk("tray-item-count", { n: e.total, done: e.placed })}
          carriedLabel={tk("carried-badge")}
          placeLabel={tk("place-button")}
          onPlace={() => {
            setSheet({ kind: "place", tray: e });
            setLimitHit(false);
            if (keptTray.current !== e.id) {
              setPicked([]);
              setMTimeOpen(false);
              setMTime("");
            }
          }}
        />
      ))}
    </div>
  );
  const limitNote =
    data.tray.length > 0 && data.daysLeft < Math.max(...data.tray.map((e) => e.total - e.placed)) ? (
      <p className="sec-sub">{tk("tray-limit", { days: data.daysLeft, max: data.daysLeft })}</p>
    ) : null;

  const trayHint = isPastWeek ? tk(ws === prevWeekStart(weekStart(data.today)) ? "tray-past-note" : "tray-past-note-far") : data.tray.length ? tk("tray-hint") : tk("tray-hint-empty");
  const pickSummary = (e: TrayEntry) =>
    picked.length
      ? tk("place-sheet.pick-summary", { days: picked.map((d) => weekdayChar(d)).join(" · "), n: picked.length, max: maxPick(e) })
      : tk("place-sheet.pick-count", { n: 0, max: maxPick(e) });
  const trayCol = (
    <aside className="wp-tray" aria-label={tk("tray-title")}>
      {sheet?.kind === "place" && tablet ? (
        <PlaceSheetPanel
          mode="place"
          testid="place-sheet"
          title={tk("place-sheet.title", { name: sheet.tray.name })}
          summary={pickSummary(sheet.tray)}
          reason={limitHit ? t("common.reason.pick-limit", { max: maxPick(sheet.tray) }) : picked.length === 0 ? tk("place-sheet.pick-reason") : undefined}
          note={data.days.some((d) => !selectable(d.date)) ? t("common.reason.past-day-place") : undefined}
          timeState={{ open: mTimeOpen, value: mTime, setOpen: setMTimeOpen, setValue: setMTime }}
          onClose={closeSheet}
          timeToggleLabel={tk("place-sheet.time-toggle")}
          timeUnsetLabel={tk("time-unset")}
          confirmLabel={tk("place-sheet.place-confirm")}
          confirmDisabled={picked.length === 0}
          onConfirm={(time) => place(sheet.tray, time, picked)}
        />
      ) : sheet?.kind === "edit" && tablet ? (
        <PlaceSheetPanel
          mode="edit"
          testid="item-edit-sheet"
          title={t("screens.week-plan.default.item-edit-sheet.title", { name: sheet.block.name })}
          moveLabel={t("screens.week-plan.default.item-edit-sheet.move-label")}
          unplaceLabel={t("screens.week-plan.default.item-edit-sheet.unplace-button")}
          unplaceHint={t("screens.week-plan.default.item-edit-sheet.unplace-hint")}
          reason={sheet.block.state === "done" ? t("common.reason.done-move") : data.days.some((d) => !selectable(d.date)) ? t("common.reason.past-day-move") : undefined}
          unplaceDisabled={sheet.block.state === "done"}
          onClose={closeSheet}
          onUnplace={() => unplace(sheet.block)}
        />
      ) : (
        <>
          <div className="sec-head">
            <h2 className="sec-title">{tk("tray-title")}</h2>
            <p className="sec-sub">{trayHint}</p>
          </div>
          {limitNote}
          {data.tray.length ? trayList : null}
          {tablet ? confirmBlock : null}
        </>
      )}
    </aside>
  );

  const pick =
    tablet && sheet
      ? sheet.kind === "place"
        ? { selectable, picked, onPick: togglePick, testid: "place-day-option" }
        : { selectable: (d: string) => selectable(d) && d !== sheet.block.date && sheet.block.state !== "done", picked: [sheet.block.date], onPick: (d: string) => move(sheet.block, d), testid: "edit-day-option" }
      : undefined;

  const gridDays = tablet ? data.days : data.days.filter((d) => d.date === selectedDay);
  // 읽기 · 탭 순서는 옮길 수 있는(놓은) 칸이 먼저 — 완료 · 놓친 칸은 옮길 수 없다 (위치는 격자 칸 번호라 모양은 그대로)
  const rank = { planned: 0, missed: 1, done: 2 } as const;
  const gridBlocks = [...(tablet ? data.blocks : data.blocks.filter((b) => b.date === selectedDay))].sort((a, b) => rank[a.state] - rank[b.state]);

  // 주간 계획 완성 새싹(#11 · 25.3 week-plan 새싹 자리) — 칸이 하나라도 있는 가장 늦은 요일 열 칸 더미 맨 위. 블록 쌓기가 끝난 뒤(간격 상한 1.2초 계산 그대로) 돋는다
  const sproutDate = [...data.days].reverse().find((d) => d.cells.length > 0)?.date;
  const stackGapK = Math.min(1, 575 / (Math.max(gridBlocks.length - 1, 1) * 50));
  const planSprout =
    celebrate && sproutDate
      ? { date: sproutDate, play: celebrate === "play", delayMs: tokenMs("d1") * stackGapK * Math.max(gridBlocks.length - 1, 0) + tokenMs("d5") }
      : null;

  const viewToggle = (
    <SegmentedControl.Root defaultValue="week" aria-label={t("common.view.label")} onValueChange={(v) => v === "month" && navigate("/month-view")}>
      <SegmentedControl.Indicator />
      <SegmentedControl.Item value="week" data-testid="view-week">
        <SegmentedControl.ItemHiddenInput />
        {t("common.view.week")}
      </SegmentedControl.Item>
      <SegmentedControl.Item value="month" data-testid="view-month">
        <SegmentedControl.ItemHiddenInput />
        {t("common.view.month")}
      </SegmentedControl.Item>
    </SegmentedControl.Root>
  );
  const weekNav = (
    <div className="wp-nav">
      <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t("screens.week-plan.default.week-prev")} onClick={() => setAnchor(prevWeekStart(ws))} data-testid="week-prev">
        <Icon svg={<GlyphIcon name="prev" size={24} />} />
      </ActionButton>
      <b className="wp-range num">{range(ws, weekEnd(ws))}</b>
      <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t("screens.week-plan.default.week-next")} onClick={() => setAnchor(nextWeekStart(ws))} data-testid="week-next">
        <Icon svg={<GlyphIcon name="next" size={24} />} />
      </ActionButton>
    </div>
  );
  const todayChip = !currentWeek ? (
    <ActionButton variant="neutralWeak" size="xsmall" className="today-chip" onClick={() => { setAnchor(TODAY); focusHeadingSoon(); }} data-testid="today-chip">
      {t("screens.week-plan.default.today-chip")}
    </ActionButton>
  ) : null;

  return (
    <AppShell current="week-plan" wide title={t("screens.week-plan.default.screen-title")}>
      <div className="wp">
        <section className="wp-head">
          <h1 className="h1 h1-tab">{tk("screen-title")}</h1>
          <div className="wp-ctl">
            {todayChip}
            {viewToggle}
          </div>
        </section>
        {weekNav}
        {k === "fresh-week" ? <p className="sec-sub wp-note">{t("screens.week-plan.fresh-week.fresh-note")}</p> : null}
        {!tablet ? (
          <div className="wp-strip" data-swap-area>
            <WeekStrip days={data.days} today={data.today} selected={selectedDay} size="s" onSelect={setDay} showDate room planSprout={planSprout} />
          </div>
        ) : null}
        <div className="wp-body" data-swap-area>
          {tablet ? (
            trayCol
          ) : (
            <section className="wp-tray-m">
              {data.tray.length > 0 || isPastWeek ? (
                <>
                  <div className="sec-head">
                    <h2 className="sec-title">{tk("tray-title")}</h2>
                    <p className="sec-sub">{trayHint}</p>
                  </div>
                  {limitNote}
                  {trayList}
                </>
              ) : null}
              {confirmBlock}
            </section>
          )}
          <div className="wp-grid panel panel-hero">
            <WeekGrid
              key={tablet ? "week" : selectedDay}
              days={gridDays}
              blocks={gridBlocks}
              today={data.today}
              mode={tablet ? "week" : "day"}
              timeUnsetLabel={tk("time-unset")}
              legend={<GridLegend />}
              blockLabel={(b) =>
                b.state === "planned"
                  ? tk("block-aria", { name: b.name, weekday: weekdayChar(b.date), time: fmtTime(b.time) ?? tk("time-unset") })
                  : t("common.block.aria-status", { name: b.name, weekday: weekdayChar(b.date), time: fmtTime(b.time) ?? tk("time-unset"), status: t(b.state === "done" ? "common.block.status-done" : "common.block.status-missed") })
              }
              onOpenBlock={(b) => setSheet({ kind: "edit", block: b })}
              freshIds={fresh}
              pick={pick}
              onMoveBlock={tablet ? move : undefined}
              canMoveTo={(b, d) => selectable(d) && d !== b.date && b.state !== "done"}
              celebrate={celebrate}
              planSprout={planSprout}
            />
          </div>
        </div>
      </div>
      {!tablet ? (
        <>
          <Sheet
            open={sheet?.kind === "place"}
            onOpenChange={(o) => {
              if (o) return;
              if (sheet?.kind === "place") keptTray.current = sheet.tray.id;
              setSheet(null);
            }}
            testid="place-sheet"
            title={sheet?.kind === "place" ? tk("place-sheet.title", { name: sheet.tray.name }) : ""}
            description={tk("place-sheet.day-hint")}
            footer={
              <>
                {limitHit && sheet?.kind === "place" ? <p className="reason" data-testid="pick-limit-reason">{t("common.reason.pick-limit", { max: maxPick(sheet.tray) })}</p> : null}
                {picked.length === 0 ? <p className="reason" data-testid="disabled-reason">{tk("place-sheet.pick-reason")}</p> : null}
                <BrandActionButton size="large" disabled={picked.length === 0} onClick={() => sheet?.kind === "place" && place(sheet.tray, mTime || null, picked)} data-testid="place-confirm-button">
                  {tk("place-sheet.place-confirm")}
                </BrandActionButton>
              </>
            }
          >
            {sheet?.kind === "place" ? <p className="pp-sum num">{pickSummary(sheet.tray)}</p> : null}
            <div className="chips" role="group" aria-label={tk("place-sheet.day-label")}>
              {data.days.map((d) => {
                const ok = selectable(d.date);
                return (
                  <button
                    key={d.date}
                    type="button"
                    className="chip-day"
                    aria-pressed={picked.includes(d.date)}
                    disabled={!ok}
                    data-testid={ok ? "place-day-option" : undefined}
                    onClick={() => togglePick(d.date)}
                  >
                    <small>{weekdayChar(d.date)}</small>
                    <b className="num">{Number(d.date.slice(8))}</b>
                  </button>
                );
              })}
            </div>
            {data.days.some((d) => !selectable(d.date)) ? <p className="reason">{t("common.reason.past-day-place")}</p> : null}
            <TimeField open={mTimeOpen} onOpenChange={setMTimeOpen} value={mTime} onChange={setMTime} label={tk("place-sheet.time-toggle")} unsetLabel={tk("time-unset")} testid="place-time" />
          </Sheet>
          <Sheet
            open={sheet?.kind === "edit"}
            onOpenChange={(o) => !o && setSheet(null)}
            testid="item-edit-sheet"
            title={sheet?.kind === "edit" ? t("screens.week-plan.default.item-edit-sheet.title", { name: sheet.block.name }) : ""}
            description={t("screens.week-plan.default.item-edit-sheet.move-label")}
            footer={
              <ActionButton variant="neutralWeak" size="large" disabled={sheet?.kind === "edit" && sheet.block.state === "done"} onClick={() => sheet?.kind === "edit" && unplace(sheet.block)} data-testid="unplace-button">
                {t("screens.week-plan.default.item-edit-sheet.unplace-button")}
              </ActionButton>
            }
          >
            <div className="chips" role="group">
              {data.days.map((d) => {
                const ok = selectable(d.date) && sheet?.kind === "edit" && d.date !== sheet.block.date && sheet.block.state !== "done";
                return (
                  <button
                    key={d.date}
                    type="button"
                    className="chip-day"
                    disabled={!ok}
                    data-testid={ok ? "edit-day-option" : undefined}
                    onClick={() => sheet?.kind === "edit" && move(sheet.block, d.date)}
                  >
                    <small>{weekdayChar(d.date)}</small>
                    <b className="num">{Number(d.date.slice(8))}</b>
                  </button>
                );
              })}
            </div>
            {sheet?.kind === "edit" && sheet.block.state === "done" ? (
              <p className="reason" data-testid="done-move-reason">{t("common.reason.done-move")}</p>
            ) : data.days.some((d) => !selectable(d.date)) ? (
              <p className="reason">{t("common.reason.past-day-move")}</p>
            ) : null}
            <p className="sec-sub">{t("screens.week-plan.default.item-edit-sheet.unplace-hint")}</p>
          </Sheet>
        </>
      ) : null}
    </AppShell>
  );
}
