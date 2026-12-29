import { focusHeadingSoon, focusSelectorSoon } from "../../lib/focus.ts";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionButton, Icon, SegmentedControl } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { TODAY, dateShort, nextWeekStart, prevWeekStart, range, weekEnd, weekLabel, weekName, weekStart, weekdayChar } from "../../lib/dates.ts";
import { API_LIVE } from "../../lib/env.ts";
import { checkIcon } from "../../lib/checkIcon.tsx";
import { iconFor } from "../../lib/goalIcon.ts";
import type { GoalN } from "../../lib/goalColor.ts";
import { monthOfWeek, monthPath, planView, writeParams } from "../../lib/planView.ts";
import { GridLegend } from "../../lib/legend.tsx";
import { navigate, useLocation } from "../../lib/router.tsx";
import { setLastPlanView } from "../../lib/session.ts";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { fmtTime } from "../../lib/timeFormat.ts";
import { TimeField } from "../../lib/timeField.tsx";
import { useToast } from "../../lib/toast.tsx";
import { reducedMotion, tokenEase, tokenMs, useSwap } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { flyCell } from "../../components/custom/FlipFly/index.tsx";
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
  /** 직접 놓거나 옮긴 칸 수 — 0 이면 자동 배치만 있는 주 */
  manualCount?: number;
  summary?: { goals: { id: string; name: string }[] };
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

/** 그 날짜가 놓을 수 있는 기간 안인가 (B-02) */
const within = (x: { from?: string; to?: string }, d: string) => (!x.from || d >= x.from) && (!x.to || d <= x.to);

/** 지금 시각 [시, 분] — 실서버는 한국 시각, 모의 서버는 날짜처럼 고정(화면 캡처가 흔들리지 않게) */
function nowTime(): [number, number] {
  if (!API_LIVE) return [14, 20];
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  const [h, m] = p.split(":").map(Number);
  return [h, m];
}

/** 놓친 칸 · 돌아온 트레이 항목인지 — 돌아오거나 넘어온 항목은 「n번 놓을 수 있어요」 (B-16) */
const isReturned = (e: TrayEntry) => /^(tr|ty|tu|cy)-/.test(e.id);

/** [놓기] 한 칸이 트레이 카드에서 요일 칸 더미로 날아가 앉는다 (B-12 · 26.5) */
function flyToDays(from: DOMRect | null, dates: string[], tablet: boolean) {
  if (!from || reducedMotion() || new URLSearchParams(location.search).has("state")) return;
  [...dates].sort().forEach((date, i) => {
    const stack = () => document.querySelector<HTMLElement>(`${tablet ? ".wg-head" : ".wp-strip"} [data-date="${date}"] .stack`);
    const st = stack();
    if (!st) return;
    const box = st.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight || box.right < 0 || box.left > window.innerWidth) return;
    const more = st.querySelector<HTMLElement>(".more");
    if (more) {
      // 접힌 요일은 「+n」이 한 번 커졌다 돌아온다
      more.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: tokenMs("d4"), delay: tokenMs("d5") * 2 + tokenMs("d1") * i, easing: tokenEase("easing") });
      return;
    }
    const target = () => [...(stack()?.querySelectorAll<HTMLElement>('i[data-state="planned"]') ?? [])].pop() ?? null;
    const cell = target();
    if (!cell) return;
    cell.style.visibility = "hidden";
    window.setTimeout(() => flyCell({ from, resolve: target, template: cell }), tokenMs("d1") * i);
  });
}

export default function WeekPlanScreen() {
  const loc = useLocation();
  // 보던 주는 주소 ?week= 에 둔다 (B-06) — 이번 주면 비운다
  const [anchor, setAnchor] = useState<string | null>(() => {
    const w = loc.params.get("week");
    return w && weekStart(w) !== weekStart(TODAY) ? weekStart(w) : null;
  });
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
  // 편집 시트의 시간 정하기 (B-04) — 고친 값은 저장하거나 요일을 고를 때 함께 옮긴다
  const [eTimeOpen, setETimeOpen] = useState(false);
  const [eTime, setETime] = useState("");
  /** 놓기를 연 트레이 카드의 배지 자리 — [놓기] 뒤 칸이 여기서 날아간다 */
  const flyFrom = useRef<DOMRect | null>(null);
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
    if (new URLSearchParams(location.search).has("state")) return;
    planView.week = anchor;
    writeParams({ week: anchor });
  }, [anchor]);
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
  const selectable = (d: string) => d >= data.today;
  const openDays = (x: { from?: string; to?: string }) => dates.filter((d) => selectable(d) && within(x, d));
  const maxPick = (e: TrayEntry) => Math.max(0, Math.min(e.total - e.placed, openDays(e).length));
  /** 기간 때문에 고를 수 없는 날이 있으면 그 이유 (B-02) */
  const periodReason = (x: { from?: string; to?: string }) => {
    const ahead = dates.filter(selectable);
    if (x.to && ahead.some((d) => d > x.to!)) return t("common.reason.goal-ended", { date: dateShort(x.to) });
    if (x.from && ahead.some((d) => d < x.from!)) return t("common.reason.goal-not-started", { date: dateShort(x.from) });
    return null;
  };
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
  const openPlace = (e: TrayEntry) => {
    toast.hide(); // 앞 안내가 새 시트를 가리지 않게 (B-08)
    flyFrom.current = document.querySelector(`[data-tray-id="${e.id}"] .glyph-badge`)?.getBoundingClientRect() ?? null;
    setSheet({ kind: "place", tray: e });
    setLimitHit(false);
    if (keptTray.current !== e.id) {
      setPicked([]);
      setMTimeOpen(false);
      setMTime("");
    }
  };
  const openEdit = (b: BlockData) => {
    toast.hide();
    setETime(b.time?.slice(0, 5) ?? "");
    setETimeOpen(false);
    setSheet({ kind: "edit", block: b });
  };

  /** 되돌리기 — 실패하면 말하고 다시 시도할 수 있게 (B-13) */
  const undoable = (run: () => Promise<unknown>) => {
    run()
      .then(() => q.reload())
      .catch(() => {
        q.reload();
        toast.show({ message: t("common.toast.undo-failed"), action: { label: t("common.action.retry"), onClick: () => undoable(run) }, testid: "undo-failed-toast" });
      });
  };
  const undoAction = (run: () => Promise<unknown>) => ({ label: t("common.action.undo"), onClick: () => undoable(run) });
  /** 낙관적으로 바꾼 뒤 저장 — 실패하면 되돌리고 다시 시도, 성공하면 done() */
  const commit = (next: (p: PlanData) => PlanData, request: () => Promise<unknown>, done: (res: unknown) => void, retry: () => void) => {
    const before = data;
    mutate(next);
    request()
      .then(done)
      .catch(() => {
        q.set(before);
        setFresh(new Set());
        toast.saveFailed(retry);
      });
  };
  const withBlocks = (p: PlanData, blocks: BlockData[], manual = 0): PlanData => ({ ...p, blocks, days: recount(p.days, blocks), manualCount: (p.manualCount ?? 0) + manual });

  const place = (entry: TrayEntry, time: string | null, dts: string[]) => {
    // 시간을 안 고르면 시간 미정 그대로 저장한다 (B-05)
    const slot = time ? time.slice(0, 5) : null;
    const added: BlockData[] = [...dts].sort().map((d, i) => ({
      id: `new-${entry.id}-${d}-${i}`,
      item: entry.item,
      name: entry.name,
      n: entry.n,
      category: entry.category,
      sampleId: entry.sampleId,
      goalId: entry.goalId,
      from: entry.from,
      to: entry.to,
      date: d,
      time: slot,
      len: 1,
      state: "planned",
    }));
    const from = flyFrom.current;
    closeSheet();
    setMTimeOpen(false);
    setMTime("");
    setFresh(new Set(added.map((b) => b.id)));
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => flyToDays(from, dts, tablet)));
    // 저장이 끝난 뒤에 성공을 알린다 — 실패하면 성공 문구 없이 화면을 되돌린다 (wk-14)
    commit(
      (p) => {
        const tray = p.tray.map((x) => (x.id === entry.id ? { ...x, placed: x.placed + dts.length } : x)).filter((x) => x.placed < x.total);
        return { ...withBlocks(p, [...p.blocks, ...added], added.length), tray };
      },
      () => send("POST", "/api/week-plan/place", { tray: entry.id, item: entry.item, dates: added.map((b) => b.date), time: slot, week: ws }),
      (res) => {
        const ids = (res as { ids?: string[] } | null)?.ids ?? [];
        const remap = new Map(added.map((b, i) => [b.id, ids[i] ?? b.id]));
        mutate((p) => ({ ...p, blocks: p.blocks.map((b) => (remap.has(b.id) ? { ...b, id: remap.get(b.id)! } : b)) }));
        setFresh(new Set(ids));
        const left = [...ids];
        toast.show({
          message: dts.length === 1 ? tk("placed-toast", { weekday: weekdayChar(dts[0]) }) : tk("placed-toast-multi", { n: dts.length }),
          action: undoAction(async () => {
            setFresh(new Set());
            while (left.length) {
              await send("POST", "/api/week-plan/unplace", { block: left[0], item: entry.item, week: ws, tray: entry.id });
              left.shift();
            }
          }),
          testid: "placed-toast",
        });
      },
      () => place(entry, time, dts),
    );
  };

  /** 옮기기 — 다른 날 · 다른 시간 · 둘 다. time 이 undefined 면 시간은 그대로 (null = 시간 미정) */
  const move = (b: BlockData, to: string, time?: string | null) => {
    const from = b.date;
    const timeChanged = time !== undefined && time !== (b.time?.slice(0, 5) ?? null);
    if (to === from && !timeChanged) return;
    const nextTime = timeChanged ? time : b.time;
    setFresh(new Set([b.id]));
    setSheet(null);
    commit(
      (p) => withBlocks(p, p.blocks.map((x) => (x.id === b.id ? { ...x, date: to, time: nextTime ?? null } : x)), 1),
      () => send("POST", "/api/week-plan/move", { block: b.id, date: to, ...(timeChanged ? { time } : {}) }),
      () => {
        const weekday = weekdayChar(to);
        const clock = fmtTime(nextTime);
        const message = !timeChanged
          ? t("screens.week-plan.default.moved-toast", { weekday })
          : to !== from
            ? clock
              ? t("screens.week-plan.default.moved-toast-time", { weekday, time: clock })
              : t("screens.week-plan.default.moved-toast-time-unset", { weekday })
            : clock
              ? t("screens.week-plan.default.time-changed-toast", { time: clock })
              : t("screens.week-plan.default.time-cleared-toast");
        toast.show({
          message,
          action: undoAction(() => {
            mutate((p) => withBlocks(p, p.blocks.map((x) => (x.id === b.id ? { ...x, date: from, time: b.time } : x)), -1));
            return send("POST", "/api/week-plan/move", { block: b.id, date: from, undo: true, ...(timeChanged ? { time: b.time?.slice(0, 5) ?? null } : {}) });
          }),
          testid: "moved-toast",
        });
      },
      () => move(b, to, time),
    );
  };

  const unplace = (b: BlockData) => {
    setSheet(null);
    commit(
      (p) => withBlocks(p, p.blocks.filter((x) => x.id !== b.id)),
      () => send("POST", "/api/week-plan/unplace", { block: b.id, item: b.item, week: ws }),
      () => {
        q.reload(); // 트레이에 돌아온 항목을 함께 보인다
        toast.show({
          message: t("screens.week-plan.default.unplaced-toast"),
          action: undoAction(() => send("POST", "/api/week-plan/unplace", { block: b.id, item: b.item, week: ws, undo: true })),
          testid: "unplaced-toast",
        });
      },
      () => unplace(b),
    );
  };

  /** 놓친 일은 오늘 화면의 「놓친 일」과 같은 요청을 쓴다 (B-03) — 지난 날 칸은 옮기기 · 배치 취소가 거절된다 */
  const missed = (b: BlockData, action: "done" | "move" | "next-week", target?: string) => {
    setSheet(null);
    const body = { date: b.date, item: b.item, id: b.id };
    if (action === "move") setFresh(new Set([b.id]));
    commit(
      (p) =>
        withBlocks(
          p,
          action === "done" ? p.blocks.map((x) => (x.id === b.id ? { ...x, state: "done" as const } : x)) : action === "move" ? p.blocks.map((x) => (x.id === b.id ? { ...x, date: target!, time: null, state: "planned" as const } : x)) : p.blocks.filter((x) => x.id !== b.id),
          action === "move" ? 1 : 0,
        ),
      () => send("POST", "/api/today/missed", { ...body, action, ...(target ? { target } : {}) }),
      () => {
        q.reload();
        toast.show({
          message: action === "move" ? t("screens.week-plan.default.moved-toast", { weekday: weekdayChar(target!) }) : t(`screens.week-plan.default.${action === "done" ? "done-toast" : "next-week-toast"}`),
          action: undoAction(() => send("POST", "/api/today/missed", { ...body, action: "undo" })),
          testid: action === "move" ? "moved-toast" : `${action}-toast`,
        });
      },
      () => missed(b, action, target),
    );
  };

  /** 완료한 일의 [완료 취소] (B-14) */
  const undoDone = (b: BlockData) => {
    setSheet(null);
    const body = { date: b.date, item: b.item, id: b.id };
    commit(
      (p) => withBlocks(p, p.blocks.map((x) => (x.id === b.id ? { ...x, state: x.date < p.today ? ("missed" as const) : ("planned" as const) } : x))),
      () => send("POST", "/api/today/check", { ...body, done: false }),
      () => {
        toast.show({
          message: t("screens.week-plan.default.undone-toast"),
          action: undoAction(() => send("POST", "/api/today/check", { ...body, done: true })),
          testid: "undone-toast",
        });
      },
      () => undoDone(b),
    );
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

  // 자동 배치만 있는 주에만 확인 버튼 — 직접 놓았거나 확인한 주는 한 줄 (B-09 · B-15)
  const planned = data.tray.length === 0 && data.blocks.length > 0 && ws >= weekStart(data.today);
  const needsConfirm = planned && !data.planConfirmed && (data.manualCount ?? 0) === 0;
  const nextWeek = ws === nextWeekStart(weekStart(data.today));
  const confirmBlock = !planned ? null : needsConfirm ? (
    <div className="wp-confirm">
      <p className="sec-sub">{t("screens.week-plan.auto-only.auto-only-note", { n: data.autoCount || data.blocks.length })}</p>
      <BrandActionButton size="large" onClick={confirmPlan} data-testid="confirm-plan-button">
        {currentWeek
          ? t("screens.week-plan.auto-only.confirm-plan-button")
          : nextWeek
            ? t("screens.week-plan.auto-only.confirm-plan-button-next")
            : t("screens.week-plan.auto-only.confirm-plan-button-week", { week: weekName(ws) })}
      </BrandActionButton>
    </div>
  ) : (
    <div className="wp-confirm wp-planned" data-testid="plan-confirmed-line">
      <span className="wp-planned-check" aria-hidden="true">{checkIcon}</span>
      <p>
        {data.planConfirmed
          ? t("screens.week-plan.auto-only.confirmed-line", { week: weekLabel(ws) })
          : t("screens.week-plan.auto-only.planned-note", { week: weekLabel(ws), n: data.manualCount ?? data.blocks.length })}
      </p>
    </div>
  );

  const trayList = (
    <div className="tray-list">
      {data.tray.map((e) => (
        <TrayItem
          key={e.id}
          entry={e}
          countLabel={isReturned(e) ? tk("tray-item-left", { n: e.total - e.placed }) : tk("tray-item-count", { n: e.total, done: e.placed })}
          carriedLabel={tk("carried-badge")}
          placeLabel={tk("place-button")}
          onPlace={() => openPlace(e)}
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

  const countOn = (d: string) => data.blocks.filter((b) => b.date === d).length;
  const dupOn = (d: string, item: string, except?: string) => data.blocks.some((b) => b.date === d && b.item === item && b.id !== except);
  /** 요일 칩 7(8)칸 + 칸 아래 그날 놓인 수 · 같은 할 일 (B-10) */
  const dayChips = (o: { item: string; except?: string; current?: string; testid: string; label: string; ok: (d: string) => boolean; pressed?: (d: string) => boolean; onPick: (d: string) => void }) => (
    <div className="chips chips-days" data-n={data.days.length} role="group" aria-label={o.label}>
      {data.days.map((d) => {
        const ok = o.ok(d.date);
        const n = countOn(d.date);
        // 「이미 있어요」는 고를 수 있는 날에만 — 지난 날 · 지금 놓인 날에는 소음이다
        const dup = ok && dupOn(d.date, o.item, o.except);
        return (
          <span key={d.date} className="chip-col">
            <button
              type="button"
              className="chip-day"
              aria-label={tk(dup ? "place-sheet.day-aria-duplicate" : "place-sheet.day-aria", { weekday: weekdayChar(d.date), n })}
              aria-pressed={o.pressed?.(d.date)}
              disabled={!ok}
              data-current={d.date === o.current || undefined}
              aria-current={d.date === o.current ? "date" : undefined}
              data-testid={ok ? o.testid : undefined}
              onClick={() => o.onPick(d.date)}
            >
              <small>{weekdayChar(d.date)}</small>
              <b className="num">{Number(d.date.slice(8))}</b>
            </button>
            <span className="chip-under" aria-hidden="true">
              <span className="num">{n > 0 ? tk("place-sheet.day-count", { n }) : null}</span>
              {dup ? <b>{tk("place-sheet.day-duplicate")}</b> : null}
            </span>
          </span>
        );
      })}
    </div>
  );

  // ── 편집 시트 (26.4) — 보통 · 놓침(이번 주) · 놓침(지난주 이전) · 완료
  const editBlock = sheet?.kind === "edit" ? sheet.block : null;
  const ed = (name: string) => t(`screens.week-plan.default.item-edit-sheet.${name}`);
  let editBody: ReactNode = null;
  let editFoot: ReactNode = null;
  if (editBlock) {
    const b = editBlock;
    const goalName = data.summary?.goals.find((g) => g.id === b.goalId)?.name;
    const info = (
      <p className="es-info">
        <GlyphIcon name={iconFor(b)} size={24} badge goal={b.n as GoalN} />
        <span className="es-info-tx">
          {goalName ? <span>{goalName}</span> : null}
          <span className="num">{fmtTime(b.time) ?? tk("time-unset")}</span>
        </span>
        {b.state === "missed" ? <em className="es-missed">{t("common.block.status-missed")}</em> : null}
      </p>
    );
    const canTarget = (d: string) => selectable(d) && within(b, d);
    const reasons = (past: string) => (
      <>
        {data.days.some((d) => !selectable(d.date)) ? <p className="reason">{past}</p> : null}
        {periodReason(b) ? <p className="reason">{periodReason(b)}</p> : null}
      </>
    );
    if (b.state === "done") {
      editBody = (
        <>
          {info}
          <p className="es-done" data-testid="done-move-reason">
            <span className="wp-planned-check" aria-hidden="true">{checkIcon}</span>
            {ed("done-note")}
          </p>
        </>
      );
      editFoot = (
        <ActionButton variant="neutralWeak" size="large" onClick={() => undoDone(b)} data-testid="edit-undone-button">
          {ed("undo-done-button")}
        </ActionButton>
      );
    } else if (b.state === "missed") {
      const thisWeekMissed = b.date >= weekStart(data.today);
      const nextStart = nextWeekStart(weekStart(data.today));
      const nextOk = !b.to || b.to >= nextStart;
      editBody = (
        <>
          {info}
          {thisWeekMissed ? (
            <div className="es-group">
              <p className="es-label">{ed("move-label")}</p>
              {dayChips({ item: b.item, except: b.id, testid: "edit-day-option", label: ed("move-label"), ok: canTarget, onPick: (d) => missed(b, "move", d) })}
              {reasons(t("common.reason.past-day-move"))}
              {!nextOk ? <p className="reason">{t("common.reason.goal-ended", { date: dateShort(b.to!) })}</p> : null}
            </div>
          ) : null}
        </>
      );
      const doneButton = (
        <ActionButton variant="neutralWeak" size="large" onClick={() => missed(b, "done")} data-testid="edit-done-button">
          {ed("done-button")}
        </ActionButton>
      );
      editFoot = thisWeekMissed ? (
        <div className="es-two">
          <ActionButton variant="neutralWeak" size="large" disabled={!nextOk} onClick={() => missed(b, "next-week")} data-testid="edit-next-week-button">
            {ed("next-week-button")}
          </ActionButton>
          {doneButton}
        </div>
      ) : (
        doneButton
      );
    } else {
      const timeDirty = eTime !== (b.time?.slice(0, 5) ?? "");
      editBody = (
        <>
          {info}
          <div className="es-group">
            <p className="es-label">{ed("move-label")}</p>
            {dayChips({ item: b.item, except: b.id, current: b.date, testid: "edit-day-option", label: ed("move-label"), ok: (d) => canTarget(d) && d !== b.date, onPick: (d) => move(b, d, timeDirty ? eTime || null : undefined) })}
            {reasons(t("common.reason.past-day-move"))}
          </div>
          <div className="es-group" data-testid="edit-time-field">
            <TimeField open={eTimeOpen} onOpenChange={setETimeOpen} value={eTime} onChange={setETime} label={ed("time-toggle")} unsetLabel={tk("time-unset")} clearLabel={ed("time-clear")} testid="edit-time" />
          </div>
        </>
      );
      // 시간 저장은 고정 영역의 주 행동 — 휠을 펼친 동안에는 이것만 두어 가려지지 않게 한다. 바꾼 것이 없으면 휠만 접는다
      editFoot = (
        <>
          {eTimeOpen || timeDirty ? (
            <BrandActionButton size="large" className="es-save" onClick={() => (timeDirty ? move(b, b.date, eTime || null) : setETimeOpen(false))} data-testid="edit-time-save">
              {ed("time-save")}
            </BrandActionButton>
          ) : null}
          {eTimeOpen ? null : (
            <>
              <p className="reason">{ed("unplace-hint")}</p>
              <ActionButton variant="neutralWeak" size="large" onClick={() => unplace(b)} data-testid="unplace-button">
                {ed("unplace-button")}
              </ActionButton>
            </>
          )}
        </>
      );
    }
  }

  const trayCol = (
    <aside className="wp-tray" aria-label={tk("tray-title")}>
      {sheet?.kind === "place" && tablet ? (
        <PlaceSheetPanel
          mode="place"
          testid="place-sheet"
          title={tk("place-sheet.title", { name: sheet.tray.name })}
          summary={pickSummary(sheet.tray)}
          reason={limitHit ? t("common.reason.pick-limit", { max: maxPick(sheet.tray) }) : picked.length === 0 ? tk("place-sheet.pick-reason") : undefined}
          note={periodReason(sheet.tray) ?? (data.days.some((d) => !selectable(d.date)) ? t("common.reason.past-day-place") : undefined)}
          timeState={{ open: mTimeOpen, value: mTime, setOpen: setMTimeOpen, setValue: setMTime }}
          onClose={closeSheet}
          timeToggleLabel={tk("place-sheet.time-toggle")}
          timeUnsetLabel={tk("time-unset")}
          confirmLabel={tk("place-sheet.place-confirm")}
          confirmDisabled={picked.length === 0}
          onConfirm={(time) => place(sheet.tray, time, picked)}
        />
      ) : editBlock && tablet ? (
        <PlaceSheetPanel mode="edit" testid="item-edit-sheet" title={t("screens.week-plan.default.item-edit-sheet.title", { name: editBlock.name })} onClose={closeSheet}>
          {editBody}
          <div className="es-foot">{editFoot}</div>
        </PlaceSheetPanel>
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
        ? {
            selectable: (d: string) => selectable(d) && within(sheet.tray, d),
            picked,
            onPick: togglePick,
            testid: "place-day-option",
            note: (d: string) => (dupOn(d, sheet.tray.item) ? tk("place-sheet.day-duplicate") : null),
          }
        : sheet.block.state === "done" || (sheet.block.state === "missed" && sheet.block.date < weekStart(data.today))
          ? undefined
          : {
              selectable: (d: string) => selectable(d) && within(sheet.block, d) && d !== sheet.block.date,
              picked: [sheet.block.date],
              onPick: (d: string) => (sheet.block.state === "missed" ? missed(sheet.block, "move", d) : move(sheet.block, d, eTime !== (sheet.block.time?.slice(0, 5) ?? "") ? eTime || null : undefined)),
              testid: "edit-day-option",
              note: (d: string) => (dupOn(d, sheet.block.item, sheet.block.id) ? tk("place-sheet.day-duplicate") : null),
            }
      : undefined;

  const gridDays = tablet ? data.days : data.days.filter((d) => d.date === selectedDay);
  const gridBlocks = tablet ? data.blocks : data.blocks.filter((b) => b.date === selectedDay);
  // 주간 계획 완성 새싹(#11 · 25.3 week-plan 새싹 자리) — 칸이 하나라도 있는 가장 늦은 요일 열 칸 더미 맨 위. 블록 쌓기가 끝난 뒤(간격 상한 1.2초 계산 그대로) 돋는다
  const sproutDate = [...data.days].reverse().find((d) => d.cells.length > 0)?.date;
  const stackGapK = Math.min(1, 575 / (Math.max(gridBlocks.length - 1, 1) * 50));
  const planSprout =
    celebrate && sproutDate
      ? { date: sproutDate, play: celebrate === "play", delayMs: tokenMs("d1") * stackGapK * Math.max(gridBlocks.length - 1, 0) + tokenMs("d5") }
      : null;

  // 주 → 월: 보던 주가 든 달을 연다. 직접 고른 요일이 있으면 그 날이 고른 날 (B-20)
  const toMonth = () => {
    const month = currentWeek ? data.today.slice(0, 7) : monthOfWeek(ws);
    planView.month = month === data.today.slice(0, 7) ? null : month;
    planView.date = day && dates.includes(day) ? day : null;
    navigate(monthPath(planView.month));
  };
  const viewToggle = (
    <SegmentedControl.Root defaultValue="week" aria-label={t("common.view.label")} onValueChange={(v) => v === "month" && toMonth()}>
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
  const goWeek = (next: string) => {
    toast.hide(); // 앞 주의 안내 · 되돌리기는 따라가지 않는다
    setAnchor(next === weekStart(data.today) ? null : next);
  };
  const weekNav = (
    <div className="wp-nav">
      <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t("screens.week-plan.default.week-prev")} onClick={() => goWeek(prevWeekStart(ws))} data-testid="week-prev">
        <Icon svg={<GlyphIcon name="prev" size={24} />} />
      </ActionButton>
      <b className="wp-range num">{range(ws, weekEnd(ws))}</b>
      <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t("screens.week-plan.default.week-next")} onClick={() => goWeek(nextWeekStart(ws))} data-testid="week-next">
        <Icon svg={<GlyphIcon name="next" size={24} />} />
      </ActionButton>
    </div>
  );
  const todayChip = !currentWeek ? (
    <ActionButton variant="neutralWeak" size="xsmall" className="today-chip" onClick={() => { setAnchor(null); setDay(null); focusHeadingSoon(); }} data-testid="today-chip">
      {t("screens.week-plan.default.go-this-week")}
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
        {data.days.length !== 7 ? <p className="sec-sub wp-note wp-switch-note">{t("screens.week-plan.default.switch-week-note", { week: weekLabel(ws), n: data.days.length })}</p> : null}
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
              onOpenBlock={openEdit}
              nowTime={nowTime}
              weekHasBlocks={data.blocks.length > 0}
              freshIds={fresh}
              pick={pick}
              onMoveBlock={tablet ? move : undefined}
              canMoveTo={(b, d) => selectable(d) && within(b, d) && b.state === "planned"}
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
            {sheet?.kind === "place" ? (
              <>
                <p className="pp-sum num">{pickSummary(sheet.tray)}</p>
                {dayChips({
                  item: sheet.tray.item,
                  testid: "place-day-option",
                  label: tk("place-sheet.day-label"),
                  ok: (d) => selectable(d) && within(sheet.tray, d),
                  pressed: (d) => picked.includes(d),
                  onPick: togglePick,
                })}
                {data.days.some((d) => !selectable(d.date)) ? <p className="reason">{t("common.reason.past-day-place")}</p> : null}
                {periodReason(sheet.tray) ? <p className="reason" data-testid="period-reason">{periodReason(sheet.tray)}</p> : null}
              </>
            ) : null}
            <TimeField open={mTimeOpen} onOpenChange={setMTimeOpen} value={mTime} onChange={setMTime} label={tk("place-sheet.time-toggle")} unsetLabel={tk("time-unset")} testid="place-time" />
          </Sheet>
          <Sheet
            open={sheet?.kind === "edit"}
            onOpenChange={(o) => !o && setSheet(null)}
            testid="item-edit-sheet"
            title={editBlock ? t("screens.week-plan.default.item-edit-sheet.title", { name: editBlock.name }) : ""}
            footer={editFoot}
          >
            {editBody}
          </Sheet>
        </>
      ) : null}
    </AppShell>
  );
}
