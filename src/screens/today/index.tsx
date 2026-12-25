import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { percent, rateAriaText, rateText, type Rate } from "../../lib/rate.ts";
import { TODAY, dateLong, dateShort, nextWeekStart, weekDates, prevWeekStart, weekLabel, weekRangeText, weekStart, weekdayChar, weekdayOf, type Weekday } from "../../lib/dates.ts";
import { focusHeadingSoon, focusQuiet } from "../../lib/focus.ts";
import { navigate, useLocation } from "../../lib/router.tsx";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { tokenMs } from "../../lib/motion.ts";
import { useToast } from "../../lib/toast.tsx";
import { AchievementMeter } from "../../components/custom/AchievementMeter/index.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { MissedSummaryRow } from "../../components/custom/MissedSummaryRow/index.tsx";
import { GoalCheck } from "../../components/custom/GoalCheck/index.tsx";
import { HeroImage, StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";
import { WeekStrip, type StripDay } from "../../components/custom/WeekStrip/index.tsx";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";
import { flyCell } from "../../components/custom/FlipFly/index.tsx";
import type { GoalN } from "../../lib/goalColor.ts";
import { iconFor, type Category } from "../../lib/goalIcon.ts";

type Item = { id: string; item: string; name: string; n: number; category?: Category; sampleId?: string | null; time: string | null; done: boolean };
type Missed = { id: string; item: string; name: string; n: number; category?: Category; sampleId?: string | null; date: string; time: string | null };
type GoalRow = { id: string; n: number; category?: Category; sampleId?: string | null; name: string; done: number; total: number; rate: Rate };
type TodayData = {
  today: string;
  date: string;
  weekDays: StripDay[];
  summary: { total: number; done: number; rate: Rate };
  items: Item[];
  missed: Missed[];
  goals: GoalRow[];
  notStarted: { firstDate: string; count: number } | null;
};

/** 체크를 로컬 데이터에 먼저 반영 (낙관적) — 달성률 · 요일 띠 · 목표별 숫자가 함께 바뀐다 */
function applyCheck(d: TodayData, itemId: string, done: boolean): TodayData {
  const item = d.items.find((i) => i.id === itemId);
  if (!item) return d;
  const items = d.items.map((i) => (i.id === itemId ? { ...i, done } : i));
  const nDone = items.filter((i) => i.done).length;
  const weekDays = d.weekDays.map((w) => {
    if (w.date !== d.date) return w;
    const cells = w.cells.map((c) => ({ ...c }));
    const idx = cells.findIndex((c) => c.goal === item.n && c.state === (done ? "planned" : "done"));
    if (idx >= 0) cells[idx].state = done ? "done" : d.date < d.today ? "missed" : "planned";
    return { ...w, cells, done: cells.filter((c) => c.state === "done").length };
  });
  const goals = d.goals.map((g) => {
    if (g.n !== item.n) return g;
    const gd = Math.max(0, Math.min(g.total, g.done + (done ? 1 : -1)));
    return { ...g, done: gd, rate: percent(gd, g.total) };
  });
  return { ...d, items, weekDays, goals, summary: { total: items.length, done: nDone, rate: percent(nDone, items.length) } };
}

/** 놓친 일을 처리한 직후 목록 · 요일 띠 · 목표별 숫자를 같은 기록에서 다시 맞춘다 (낙관적). 서버 응답이 오면 다시 불러와 덮어쓴다 */
function applyMissed(d: TodayData, m: Missed, action: "move" | "done" | "next-week", target?: string): TodayData {
  const weekDays = d.weekDays.map((w) => {
    let cells = w.cells.map((c) => ({ ...c }));
    if (w.date === m.date) {
      const i = cells.findIndex((c) => c.goal === m.n && c.state === "missed");
      if (i >= 0) {
        if (action === "done") cells[i].state = "done";
        else cells = cells.filter((_, k) => k !== i);
      }
    }
    if (action === "move" && target && w.date === target) cells.push({ goal: m.n, state: "planned" });
    return { ...w, cells, planned: cells.length, done: cells.filter((c) => c.state === "done").length };
  });
  const inWeek = (date?: string) => !!date && d.weekDays.some((w) => w.date === date);
  const goals = d.goals.map((g) => {
    if (g.n !== m.n) return g;
    const total = Math.max(0, g.total + (action === "done" ? 0 : -1) + (action === "move" && inWeek(target) ? 1 : 0));
    const done = g.done + (action === "done" ? 1 : 0);
    return { ...g, done, total, rate: percent(done, total) };
  });
  return { ...d, weekDays, goals, missed: d.missed.filter((x) => x.id !== m.id) };
}

/** 응답을 기다리는 중인 새싹 연출 기록 키 — 저장 실패 때 지워 다시 연출이 나오게 한다 */
const sproutPending = new Set<string>();

export default function TodayScreen() {
  const loc = useLocation();
  const [picked, setPicked] = useState<string | null>(loc.params.get("date"));
  const q = useFetch<TodayData>(picked ? `/api/today?date=${picked}` : "/api/today");
  const toast = useToast();
  const [sheetFor, setSheetFor] = useState<Missed | null>(null);
  // 생동감 묶음 — #7 체크 +1 · #8 모두 완료 새싹 · #5/#10 처리한 놓친 항목 줄이 접히며 사라짐
  const [plusKey, setPlusKey] = useState(0);
  const [sproutPlay, setSproutPlay] = useState(false);
  const [leaving, setLeaving] = useState<{ m: Missed; at: number }[]>([]);
  const data = q.data;
  const missedTitleRef = useRef<HTMLHeadingElement>(null);
  const dateTitleRef = useRef<HTMLHeadingElement>(null);
  const focusDateTitle = useRef(false);
  const goDateTitle = () => {
    const el = dateTitleRef.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    focusQuiet(el);
  };
  // 요일 띠에서 날짜를 고르면 바뀐 날짜 제목으로 올라가 초점을 둔다 (wk-24)
  useEffect(() => {
    if (focusDateTitle.current && data) {
      focusDateTitle.current = false;
      goDateTitle();
    }
  }, [data?.date]);
  const goMissed = () => {
    const el = missedTitleRef.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    focusQuiet(el);
  };

  const state = useMemo(() => {
    if (!data) return "default";
    const isToday = data.date === data.today;
    if (data.notStarted) return "not-started";
    if (data.items.length === 0 && isToday) return "empty";
    if (data.date > data.today) return "future-day";
    if (data.date < data.today) return weekStart(data.date) === weekStart(data.today) ? "past-day" : "past-week-day";
    if (data.items.length > 0 && data.items.every((i) => i.done) && data.missed.length === 0) return "all-done";
    return data.missed.length > 0 ? "missed" : "default";
  }, [data]);

  // 상태 전용 문구가 없으면 default 문구를 쓴다 (모두 완료 상태에서도 목록을 그대로 보인다)
  const key = (k: string) => (has(`screens.today.${state}.${k}`) ? `screens.today.${state}.${k}` : `screens.today.default.${k}`);

  const toggle = (item: Item) => {
    if (!data) return;
    const done = !item.done;
    // 낙관적 갱신 전 기록을 한 곳에 보관 — 실패하면 링 · 목록 · 요일 띠를 이 한 출처로 함께 되돌린다 (rv-42)
    const before = data;
    let sproutMemo: string | null = null;
    // 체크할 때만 +1 이 떠오르고(해제는 없음), 이 체크로 「오늘 할 일 모두 완료」가 되는 순간 새싹이 자란다 — 같은 날 한 번만 (25절 #7 · #8)
    if (done) {
      setPlusKey((k) => k + 1);
      const after = applyCheck(data, item.id, true);
      const wasAll = data.items.every((i) => i.done) && data.missed.length === 0;
      if (!wasAll && after.items.every((i) => i.done) && after.missed.length === 0 && data.date === data.today) {
        // 「연출을 이미 봤다」 기록은 서버 응답이 성공한 뒤에 남긴다 — 저장이 실패해 다시 체크하면 연출이 다시 나온다. 응답을 기다리는 동안의 재체크는 메모리 표시로 막는다
        const memo = `chagok.sprout.${data.date}`;
        let seen = sproutPending.has(memo);
        try {
          seen = seen || sessionStorage.getItem(memo) === "1";
        } catch {
          /* 기억 못 해도 연출은 한 번 */
        }
        if (!seen) sproutPending.add(memo);
        sproutMemo = memo;
        if (!seen) {
          setSproutPlay(true);
          window.setTimeout(() => setSproutPlay(false), tokenMs("d6") * 5);
        }
      }
    }
    q.set((prev) => applyCheck(prev, item.id, done));
    const memoKey = sproutMemo;
    send("POST", "/api/today/check", { date: data.date, item: item.item, done, id: item.id })
      .then(() => {
        if (!memoKey) return;
        try {
          sessionStorage.setItem(memoKey, "1");
        } catch {
          /* 기억 못 해도 연출은 한 번 */
        }
      })
      .catch(() => {
      if (memoKey) sproutPending.delete(memoKey);
      q.set(before);
      toast.saveFailed(() => toggle({ ...item, done: !done }));
    });
  };

  const handleMissed = (m: Missed, action: "move" | "done" | "next-week", targetDate?: string) => {
    if (!data) return;
    const before = data;
    // #10 미루기 FLIP — 줄의 아이콘 위치를 먼저 재 두고, 갱신 뒤 도착 칸이 생기면 사본이 날아가 앉는다. 줄은 #5 처럼 접히며 사라진다
    const rowEl = document.querySelector<HTMLElement>(`[data-missed-id="${m.id}"]`);
    const fromRect = (rowEl?.querySelector<HTMLElement>(".glyph-wrap, .glyph") ?? rowEl)?.getBoundingClientRect();
    setLeaving((l) => [...l, { m, at: data.missed.findIndex((x) => x.id === m.id) }]);
    q.set((prev) => applyMissed(prev, m, action, targetDate));
    setSheetFor(null);
    if (fromRect && action !== "done") {
      // 도착 칸은 갱신 · 줄 접힘 · 시트 닫힘이 끝난 뒤에야 제자리라 FlipFly 가 가만히 있을 때 다시 찾아 잰다 (rv-152)
      const colSel = () => (action === "move" && targetDate ? document.querySelector<HTMLElement>(`.td-week .wday[data-date="${targetDate}"]`) : null);
      // 칸이 5개를 넘으면 쌓기가 「칸 4개 + 더보기 표시」가 되므로 전체 개수는 칸 + 더보기 숫자로 센다
      const totalIn = (col: HTMLElement | null) => (col ? col.querySelectorAll(".stack .cell").length + Number(col.querySelector<HTMLElement>(".stack .more")?.dataset.n ?? 0) : 0);
      const countBefore = totalIn(colSel());
      const tpl = document.querySelector<HTMLElement>(`.td-week .stack .cell.g-${m.n}[data-state="planned"]`) ?? document.querySelector<HTMLElement>(`.td-week .stack .cell.g-${m.n}`) ?? document.querySelector<HTMLElement>(".td-week .stack .cell");
      flyCell({
        from: fromRect,
        template: tpl,
        resolve: action !== "move" ? null : () => {
          const col = colSel();
          if (!col || totalIn(col) <= countBefore) return null;
          // 새 칸은 같은 상태 안에서 맨 뒤에 놓이므로 보이는 마지막 놓임 칸(가득 찼으면 더보기 표시 자리)이 도착 자리다
          const more = col.querySelector<HTMLElement>(".stack .more");
          if (more) return more;
          const planned = [...col.querySelectorAll<HTMLElement>('.stack .cell[data-state="planned"]')];
          return planned[planned.length - 1] ?? null;
        },
      });
    }
    const undo = () => {
      send("POST", "/api/today/missed", { date: m.date, item: m.item, action: "undo", target: targetDate }).finally(() => q.reload());
    };
    // 저장이 끝난 뒤에 성공을 알린다 — 실패하면 성공 문구 없이 항목이 제자리로 돌아온다 (wk-14)
    send("POST", "/api/today/missed", { date: m.date, item: m.item, action, target: targetDate })
      .then(() => {
        q.reload();
        if (action === "move")
          toast.show({ message: t("screens.today.missed.moved-toast", { weekday: weekdayChar(targetDate!) }), action: { label: t("common.action.undo"), onClick: undo }, testid: "moved-toast" });
        if (action === "next-week")
          toast.show({ message: t("screens.today.missed.next-week-toast"), action: { label: t("common.action.undo"), onClick: undo }, testid: "next-week-toast" });
        if (action === "done")
          toast.show({ message: t("screens.today.missed.done-toast"), action: { label: t("common.action.undo"), onClick: undo }, testid: "done-toast" });
      })
      .catch(() => {
        q.set(before);
        toast.saveFailed(() => handleMissed(m, action, targetDate));
      });
  };

  if (q.error) {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)}><ErrorState screen="today" onRetry={q.reload} /></SkeletonScreen>
      </AppShell>
    );
  }
  if (!data) {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)} always><SkeletonRows label={t("screens.today.loading.label")} panels={["ring", 4, 2]} className="sk-today" /></SkeletonScreen>
      </AppShell>
    );
  }

  const isToday = data.date === data.today;
  const weekendNow = ["sat", "sun"].includes(weekdayOf(data.today));
  const sorted = data.items;
  const locked = state === "future-day";
  const dateTitle = dateLong(data.date);
  const todayChip =
    !isToday ? (
      <ActionButton variant="neutralWeak" size="xsmall" className="today-chip" onClick={() => { setPicked(TODAY); focusHeadingSoon(); }} data-testid="today-chip">
        {t(key("today-chip"))}
      </ActionButton>
    ) : null;

  const headBlock = (
    <section className="td-head">
      <div className="td-head-tx">
        <h1 className="h1" ref={dateTitleRef} tabIndex={-1}>{dateTitle}</h1>
        {todayChip}
      </div>
      {state === "all-done" || state === "not-started" || state === "empty" ? null : <HeroImage asset="hero-sprout" className="td-hero" />}
    </section>
  );

  if (state === "not-started" && data.notStarted) {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)}>
        <div className="td-state">
          <StateArt
            kind="notice"
            asset="hero-sun-cloud"
            title={t("screens.today.not-started.state-title", { date: dateLong(data.notStarted.firstDate) })}
            description={t("screens.today.not-started.state-desc", { n: data.notStarted.count })}
            action={
              <BrandActionButton size="large" onClick={() => navigate(`/week-plan?week=${data.notStarted?.firstDate}`)} data-testid="open-week-plan-button">
                {t("screens.today.not-started.open-week-plan")}
              </BrandActionButton>
            }
          />
        </div>
        </SkeletonScreen>
      </AppShell>
    );
  }
  if (state === "empty") {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)}>
        <div className="td-state">
          <StateArt
            kind="empty"
            asset="hero-empty-box"
            title={t("screens.today.empty.state-title")}
            description={t("screens.today.empty.state-desc")}
            action={
              <BrandActionButton size="large" onClick={() => navigate("/week-plan")} data-testid="open-week-plan-button">
                {t("screens.today.empty.open-week-plan")}
              </BrandActionButton>
            }
          />
        </div>
        </SkeletonScreen>
      </AppShell>
    );
  }

  const listTitleDate = state === "past-day" || state === "past-week-day" || state === "future-day" ? dateShort(data.date) : "";
  const heroLabel = !isToday && has(key("hero-label-day")) ? t(key("hero-label-day"), { date: dateShort(data.date) }) : t(key("hero-label"));
  const heroDetail = state === "future-day" ? t("screens.today.future-day.hero-detail-future", { total: data.summary.total }) : t(key("hero-detail"), { total: data.summary.total, done: data.summary.done });
  const viewWeek = weekStart(data.date);
  const stripTitle = viewWeek === weekStart(data.today) ? t(key("week-strip-label")) : weekLabel(viewWeek, data.today);
  const goalSummaryTitle =
    state === "past-week-day"
      ? viewWeek === prevWeekStart(weekStart(data.today))
        ? t("screens.today.past-week-day.goal-summary-label-day")
        : t("screens.today.past-week-day.goal-summary-label-range", { range: weekRangeText(viewWeek) })
      : t(key("goal-summary-label"));
  const heroPeriod = isToday ? t("common.rate-period.today") : t("common.rate-period.review", { range: dateShort(data.date) });
  const none = data.summary.rate === null;
  const meter = (
    <SurfacePanel tone="hero" className="td-meter">
      <AchievementMeter
        size="large"
        value={data.summary.rate}
        label={none ? rateText(null, heroPeriod, () => "") : heroLabel}
        detail={none ? undefined : heroDetail}
        ariaLabel={rateAriaText(data.summary.rate, heroPeriod, undefined, (n) => t("common.format.percent", { n }))}
        plusKey={plusKey}
      />
    </SurfacePanel>
  );

  const doneCard =
    state === "all-done" ? (
      <SurfacePanel className="td-done">
        <StateArt
          kind="complete"
          asset="hero-medal"
          alt={t("screens.today.all-done.complete-art-alt")}
          title={t("screens.today.all-done.done-title")}
          description={t("screens.today.all-done.done-desc")}
          action={
            <BrandActionButton size="large" onClick={() => navigate(weekendNow ? `/week-plan?week=${nextWeekStart(weekStart(data.today))}` : "/week-plan")} data-testid="open-week-plan-button">
              {t(weekendNow ? "screens.today.all-done.open-week-plan-weekend" : "screens.today.all-done.open-week-plan")}
            </BrandActionButton>
          }
        />
      </SurfacePanel>
    ) : null;

  // 처리한 놓친 항목은 접히며 사라진다 (#5) — 갱신된 목록에 이미 없는 항목의 사본(leaving)을 원래 자리에 끼워 접는다
  const missedRows = (() => {
    const rows: { m: Missed; gone: boolean }[] = data.missed.map((m) => ({ m, gone: false }));
    [...leaving]
      .sort((a, b) => a.at - b.at)
      .forEach(({ m, at }) => {
        if (!rows.some((r) => r.m.id === m.id)) rows.splice(Math.min(Math.max(at, 0), rows.length), 0, { m, gone: true });
      });
    return rows;
  })();
  const missedBlock =
    (state === "missed" && data.missed.length > 0) || leaving.length > 0 ? (
      <div className="td-missed">
        <div className="sec-head">
          <h2 className="sec-title td-missed-title" ref={missedTitleRef} tabIndex={-1}>
            <GlyphIcon name="warn" size={24} />
            {t("screens.today.missed.missed-title", { n: data.missed.length })}
          </h2>
          <p className="sec-sub">{t("screens.today.missed.missed-hint")}</p>
        </div>
        <ul className="rows rows-collapse">
          {missedRows.map(({ m, gone }) => (
            <RowCollapse key={m.id} as="li" present={!gone} onExited={() => setLeaving((l) => l.filter((x) => x.m.id !== m.id))}>
              <div className={`row g-${m.n}`} data-missed="true" data-missed-id={m.id}>
                <GlyphIcon name={iconFor(m)} size={40} badge goal={m.n as GoalN} />
                <span className="row-tx">
                  <strong>{m.name}</strong>
                  <span>{dateShort(m.date)}</span>
                </span>
                <span className="missed-acts">
                  <ActionButton variant="neutralWeak" size="small" className="missed-act" onClick={() => handleMissed(m, "done")} data-testid="missed-done-button">
                    {t("screens.today.missed.missed-done-button")}
                  </ActionButton>
                  <ActionButton variant="neutralWeak" size="small" className="missed-act" onClick={() => setSheetFor(m)} data-testid="missed-move-button">
                    {t("screens.today.missed.missed-move-button")}
                  </ActionButton>
                </span>
              </div>
            </RowCollapse>
          ))}
        </ul>
      </div>
    ) : null;

  const listBlock = (
      <section className="td-list">
        <div className="sec-head">
          <h2 className="sec-title">{t(key("list-title"), { date: listTitleDate })}</h2>
          <p className="sec-sub">{locked ? t("screens.today.future-day.future-notice") : t(key("list-hint"))}</p>
        </div>
        {missedBlock}
        <ul className="rows">
          {sorted.map((i) => (
            <li key={i.id} className={`row g-${i.n}`} data-done={i.done}>
              <GoalCheck
                goal={i.n as GoalN}
                checked={i.done}
                locked={locked}
                label={locked ? t("screens.today.future-day.check-item-locked-aria", { name: i.name }) : t(i.done ? key("check-item-done-aria") : key("check-item-aria"), { name: i.name })}
                onToggle={() => toggle(i)}
              />
              <GlyphIcon name={iconFor(i)} size={40} badge goal={i.n as GoalN} />
              <span className="row-tx">
                <strong>{i.name}</strong>
              </span>
              <span className={`row-time num ${i.time ? "" : "unset"}`}>{fmtTime(i.time) ?? t(key("time-unset"))}</span>
            </li>
          ))}
        </ul>
      </section>
    );

  const select = (d: string) => {
    if (d === data.date) {
      goDateTitle();
      return;
    }
    focusDateTitle.current = true;
    setPicked(d === TODAY ? TODAY : d);
  };
  const weekBlock = (
    <section className="td-week">
      <div className="sec-head">
        <h2 className="sec-title">{stripTitle}</h2>
      </div>
      <SurfacePanel className="td-week-panel">
        <WeekStrip days={data.weekDays} today={data.today} selected={data.date} onSelect={select} sprout={{ date: data.today, show: state === "all-done", play: sproutPlay, delayMs: tokenMs("d6") }} />
      </SurfacePanel>
    </section>
  );

  const goalsBlock = (
      <section className="td-goals">
        <div className="sec-head">
          <h2 className="sec-title">{goalSummaryTitle}</h2>
        </div>
        <div className="goal-rows">
            {data.goals.map((g) => (
              <AchievementMeter
                key={g.id}
                size="compact"
                value={g.rate}
                goal={g.n as GoalN}
                name={g.name}
                sub={g.rate === null ? rateText(null, stripTitle, () => "") : t("common.goal-count.label", { week: stripTitle, done: g.done, total: g.total })}
                ariaLabel={rateAriaText(g.rate, stripTitle, g.name, () => t("common.goal-count.aria", { week: stripTitle, done: g.done, total: g.total }))}
              />
            ))}
        </div>
      </section>
    );

  return (
    <AppShell current="today">
      <div className="td" data-state={state}>
        {headBlock}
        <div className="td-meter-wrap">
          {meter}
          {state === "missed" && data.missed.length > 0 ? (
            <MissedSummaryRow
              count={data.missed.length}
              label={t("screens.today.missed.missed-summary", { n: data.missed.length })}
              ariaLabel={t("screens.today.missed.missed-summary-aria", { n: data.missed.length })}
              onPress={goMissed}
            />
          ) : null}
        </div>
        <div className="td-left">
          {doneCard}
          {listBlock}
        </div>
        <div className="td-right">
          {weekBlock}
          {goalsBlock}
        </div>
      </div>
      <Sheet
        open={!!sheetFor}
        onOpenChange={(o) => !o && setSheetFor(null)}
        testid="reschedule-sheet"
        title={t("screens.today.missed.reschedule-sheet.title")}
        description={sheetFor?.name}
        footer={
          <ActionButton variant="neutralWeak" size="large" onClick={() => sheetFor && handleMissed(sheetFor, "next-week")} data-testid="reschedule-next-week-option">
            {t("screens.today.missed.reschedule-sheet.next-week-option")}
          </ActionButton>
        }
      >
        <div className="chips" role="group">
          {weekDates(data.today).map((d) => {
            const ok = d >= data.today;
            const w = weekdayOf(d) as Weekday;
            return (
              <button
                key={d}
                type="button"
                className="chip-day"
                disabled={!ok}
                aria-label={t("screens.today.missed.reschedule-sheet.day-option-aria", { weekday: weekdayChar(d) })}
                data-testid={ok ? "reschedule-day-option" : undefined}
                data-weekday={w}
                onClick={() => sheetFor && handleMissed(sheetFor, "move", d)}
              >
                <small>{weekdayChar(d)}</small>
                <b className="num">{Number(d.slice(8))}</b>
              </button>
            );
          })}
        </div>
        {weekDates(data.today).some((d) => d < data.today) ? <p className="reason" data-testid="past-day-reason">{t("screens.today.missed.reschedule-sheet.past-day-reason")}</p> : null}
      </Sheet>
    </AppShell>
  );
}
