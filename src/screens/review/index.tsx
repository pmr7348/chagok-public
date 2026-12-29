import { rateAriaText, rateText, type Rate } from "../../lib/rate.ts";
import { useEffect, useRef, useState } from "react";
import { ActionButton, Icon } from "@seed-design/react";
import { useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { dateLong, nextWeekStart, weekParts, weekRangeText, weekStart, weekdayOf, weekdayShort, type Weekday } from "../../lib/dates.ts";
import { returnFocus } from "../../lib/focus.ts";
import { tokenMs, useArrival, useSwap } from "../../lib/motion.ts";
import { navigate, useLocation } from "../../lib/router.tsx";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { AchievementMeter } from "../../components/custom/AchievementMeter/index.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { sproutStageFor } from "../../components/custom/SproutGrowth/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";
import { WeekBars } from "../../components/custom/WeekBars/index.tsx";
import type { GoalN } from "../../lib/goalColor.ts";
import { iconFor, type Category } from "../../lib/goalIcon.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";

type Week = { start: string; end: string };
type WeekKind = "this" | "last" | "other";
type ReviewData = {
  empty: boolean;
  today: string;
  week: Week & { isCurrent: boolean; kind: WeekKind };
  meter: { total: number; done: number; rate: Rate };
  bars: { date: string; weekday: Weekday; rate: Rate; done: number; total: number; cells: { goal: number; state: "done" | "planned" | "missed" }[] }[];
  goals: { id: string; n: number; category?: Category; sampleId?: string | null; name: string; done: number; total: number; rate: Rate }[];
  nav: { prev: string | null; next: string | null };
  gap: boolean;
  lastRecord: string | null;
  autoOnly: number;
  /** 그 주의 놓친 일 — 날짜 · 시간순 */
  missedItems?: { date: string; name: string; n: number; category?: Category; sampleId?: string | null; time: string | null }[];
  planned: { kind: "placed" | "confirmed"; week: "this" | "next"; count: number } | null;
};


export default function ReviewScreen() {
  const loc = useLocation();
  // 주는 주소 ?week= 에 둔다 — 주 고르기 풀 페이지에서 돌아와도 · 뒤로 가기로 돌아와도 보던 주가 그대로다 (F6 1f)
  const [week, setWeekState] = useState<string | null>(() => (loc.params.get("week") ? weekStart(loc.params.get("week")!) : null));
  const setWeek = (next: string) => {
    setWeekState(next);
    const url = new URL(location.href);
    url.searchParams.set("week", next);
    history.replaceState(history.state, "", url.pathname + url.search);
  };
  const q = useFetch<ReviewData>(week ? `/api/review?week=${week}` : "/api/review");
  const chipRef = useRef<HTMLButtonElement>(null);
  /** 놓친 일 [더 보기] 를 편 주 — 주를 넘기면 다시 접힌다 */
  const [moreWeek, setMoreWeek] = useState<string | null>(null);
  const d = q.data;
  const tablet = useIsTablet();
  const base = "screens.review";
  // #13 다른 화면에서 들어와 열렸을 때만 숫자 · 링 · 요일 막대 · 새싹이 차례로 (같은 화면의 주 넘기기는 #12 만)
  const arrivedAtMount = useArrival();
  const [live, setLive] = useState(true);
  const loaded = !!q.data;
  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(() => setLive(false), tokenMs("d6") * 6);
    return () => window.clearTimeout(id);
  }, [loaded]);
  const arrived = arrivedAtMount && live;
  useSwap(d?.week.start ?? null, () => document.querySelector(".rv"));

  // 주 고르기에서 돌아왔으면 초점은 주 칩으로 (flows 1g)
  useEffect(() => {
    if (d && returnFocus.chip && chipRef.current) {
      returnFocus.chip = false;
      chipRef.current.focus({ preventScroll: true });
    }
  }, [d]);

  if (q.error)
    return (
      <AppShell current="review" title={t(`${base}.default.screen-title`)}>
        <SkeletonScreen title={t(`${base}.default.screen-title`)}><ErrorState screen="review" onRetry={q.reload} /></SkeletonScreen>
      </AppShell>
    );
  if (!d)
    return (
      <AppShell current="review" title={t(`${base}.default.screen-title`)}>
        <SkeletonScreen title={t(`${base}.default.screen-title`)}><SkeletonRows label={t(`${base}.loading.label`)} panels={["ring", 3, 3]} className="sk-review" /></SkeletonScreen>
      </AppShell>
    );
  const weekendNow = ["sat", "sun"].includes(weekdayOf(d.today));
  const sfx = weekendNow ? "next" : "this";
  if (d.empty)
    return (
      <AppShell current="review" title={t(`${base}.default.screen-title`)}>
        <SkeletonScreen title={t(`${base}.default.screen-title`)}>
        <div className="td-state">
          <StateArt
            kind="empty"
            asset="glyph:review"
            title={t(`${base}.empty.state-title`)}
            description={t(`${base}.empty.state-desc`)}
            action={
              <BrandActionButton size="large" onClick={() => navigate(`/week-plan?week=${weekendNow ? nextWeekStart(weekStart(d.today)) : weekStart(d.today)}`)} data-testid="open-week-plan-button">
                {t(`${base}.empty.open-week-plan-${sfx}`)}
              </BrandActionButton>
            }
          />
        </div>
        </SkeletonScreen>
      </AppShell>
    );

  // 문구 묶음 — 계획함 > 쉬었던 주 > 기본 (gap-week 에서도 계획함이면 같은 자리 버튼이 바뀐다 · F6 1j)
  const k = d.planned ? "week-planned" : d.gap ? "gap-week" : "default";
  const kind = (start: string, fallback: WeekKind) => (start === d.week.start ? d.week.kind : fallback);
  const nameOf = (start: string, kd: WeekKind) =>
    kd === "this" ? t(`${base}.${k}.week-select-this`) : kd === "last" ? t(`${base}.${k}.week-select-last`) : t(`${base}.${k}.week-option`, { ...weekParts(start), range: weekRangeText(start) });
  // 계획할 주 — 토 · 일이면 다음 주, 월~금이면 이번 주 (F6 짝표)
  const planWeek = weekendNow ? nextWeekStart(weekStart(d.today)) : weekStart(d.today);
  const current = nameOf(d.week.start, kind(d.week.start, d.week.kind));
  const planned = d.planned;
  const plannedWeek = planned ? t(`${base}.${k}.planned-week-${planned.week}`) : "";

  const stepBtn = (dir: "prev" | "next", target: string | null) => (
    <ActionButton
      variant="neutralOutline"
      size="small"
      layout="iconOnly"
      className="wk-step"
      disabled={target === null}
      aria-label={t(`${base}.${k}.week-${dir}-aria`)}
      onClick={() => target && setWeek(target)}
      data-testid={`week-${dir}-button`}
    >
      <Icon svg={<GlyphIcon name={dir} size={24} />} />
    </ActionButton>
  );

  const cta = planned ? (
    <>
      <p className="rv-planned-note">{t(planned.kind === "placed" ? `${base}.${k}.planned-note-placed` : `${base}.${k}.planned-note-confirmed`, { week: plannedWeek, n: planned.count })}</p>
      <BrandActionButton size="large" onClick={() => navigate(`/week-plan?week=${planned.week === "next" ? nextWeekStart(weekStart(d.today)) : weekStart(d.today)}`)} data-testid="open-planned-week-button">
        {t(`${base}.${k}.open-planned-week-${planned.week}`)}
      </BrandActionButton>
    </>
  ) : (
    <>
      {d.autoOnly > 0 ? <p className="sec-sub">{t(`${base}.default.auto-only-note`, { n: d.autoOnly })}</p> : null}
      <BrandActionButton size="large" onClick={() => navigate(`/week-plan?week=${planWeek}`)} data-testid="plan-week-button">
        {t(`${base}.${k}.plan-week-${sfx}`)}
      </BrandActionButton>
    </>
  );

  return (
    <AppShell current="review" title={t(`${base}.default.screen-title`)}>
      <div className={`rv ${d.gap ? "rv-gapview" : ""}`}>
        <section className="wp-head">
          <h1 className="h1 h1-tab">{t(`${base}.${k}.screen-title`)}</h1>
          <div className="rv-step">
            {stepBtn("prev", d.nav.prev)}
            <ActionButton ref={chipRef} variant="neutralWeak" size="small" className="touch-44 rv-chip" onClick={() => navigate(`/week-picker?week=${d.week.start}`)} data-testid="week-select-button">
              <span className="rv-chip-label" aria-live="polite">{current}</span>
              <GlyphIcon name="next" size={20} className="rot-down" />
            </ActionButton>
            {stepBtn("next", d.nav.next)}
          </div>
        </section>
        {d.gap ? (
          <div className="rv-cols" data-swap-area>
            <div className="rv-left">{gapCard()}</div>
            <div className="rv-right"><div className="rv-cta">{cta}</div></div>
          </div>
        ) : (
        <div className={`rv-cols ${planned ? "rv-has-planned" : ""}`} data-swap-area>
          <div className="rv-left">
            <SurfacePanel tone="hero" className="rv-meter">
              <AchievementMeter reveal={arrived} sprout={!planned && sproutStageFor(d.meter.rate) ? { stage: sproutStageFor(d.meter.rate)!, play: arrived } : null} size="large" value={d.meter.rate} label={d.meter.rate === null ? rateText(null, current, () => "") : t(`${base}.${k}.meter-label`)} detail={d.meter.rate === null ? undefined : t(`${base}.${k}.meter-detail`, { total: d.meter.total, done: d.meter.done })} ariaLabel={rateAriaText(d.meter.rate, current, undefined, (n) => t("common.format.percent", { n }))} />
            </SurfacePanel>
            <section className="rv-bars-sec">
              <div className="sec-head rv-bars-head">
                <h2 className="sec-title">{t(`${base}.${k}.week-bars-label`)}</h2>
                {d.bars.some((b) => b.cells.some((c) => c.state === "missed")) ? (
                  <span className="rv-bars-key"><b className="lg-cell" data-k="missed" />{t("common.legend.missed")}</span>
                ) : null}
              </div>
              <SurfacePanel className="rv-bars">
                <WeekBars
                  play={arrived}
                  days={d.bars.map((b) => ({
                    label: weekdayShort(b.weekday),
                    done: b.done,
                    total: b.total,
                    cells: b.cells,
                    aria: b.total > 0 ? t("common.strip.day-aria", { weekday: weekdayShort(b.weekday), total: b.total, done: b.done }) : t("common.strip.day-aria-none", { weekday: weekdayShort(b.weekday) }),
                  }))}
                />
              </SurfacePanel>
            </section>
            {tablet ? missedSection() : null}
          </div>
          <div className="rv-right">
            <section className="rv-goals-sec">
              <div className="sec-head"><h2 className="sec-title">{t(`${base}.${k}.goal-rate-label`)}</h2></div>
              <div className="rv-goals">
                {d.goals.map((g) => (
                  <AchievementMeter key={g.id} size="compact" value={g.rate} goal={g.n as GoalN} name={g.name} sub={g.rate === null ? rateText(null, current, () => "") : t(`${base}.${k}.goal-rate-detail`, { done: g.done, total: g.total })} ariaLabel={rateAriaText(g.rate, current, g.name, (n) => t("common.format.percent", { n }))} />
                ))}
              </div>
            </section>
            {tablet ? null : missedSection()}
            {planned ? (
              <SurfacePanel className="rv-planned">
                <StateArt
                  kind="complete"
                  asset="hero-sprout"
                  title={t(planned.kind === "placed" ? `${base}.week-planned.planned-note-placed` : `${base}.week-planned.planned-note-confirmed`, { week: plannedWeek, n: planned.count })}
                  action={
                    <BrandActionButton size="large" onClick={() => navigate(`/week-plan?week=${planned.week === "next" ? nextWeekStart(weekStart(d.today)) : weekStart(d.today)}`)} data-testid="open-planned-week-button">
                      {t(`${base}.week-planned.open-planned-week-${planned.week}`)}
                    </BrandActionButton>
                  }
                />
              </SurfacePanel>
            ) : (
              <div className="rv-cta">{cta}</div>
            )}
          </div>
        </div>
        )}
      </div>
    </AppShell>
  );

  /** 놓친 일 — 보기 전용. 5개까지 보이고 나머지는 펼친다 (B-30) */
  function missedSection() {
    const items = d!.missedItems ?? [];
    if (!items.length) return null;
    const kk = `${base}.${k}`;
    const open = moreWeek === d!.week.start;
    const row = (m: (typeof items)[number], i: number) => (
      <div className={`rv-missed-row g-${m.n}`} data-testid="review-missed-item" key={i}>
        <GlyphIcon name={iconFor(m)} size={24} badge goal={m.n as GoalN} />
        <span className="rv-missed-tx">
          <strong>{m.name}</strong>
          <span>{dateLong(m.date)}</span>
        </span>
        <span className="rv-missed-time num">{fmtTime(m.time) ?? t(`${kk}.missed-time-unset`)}</span>
      </div>
    );
    return (
      <section className="rv-missed" data-testid="missed-list">
        <div className="sec-head"><h2 className="sec-title">{t(`${kk}.missed-title`, { n: items.length })}</h2></div>
        <div className="rv-missed-rows">
          {items.slice(0, 5).map(row)}
          {open ? <RowCollapse enter><div className="rv-missed-rows">{items.slice(5).map(row)}</div></RowCollapse> : null}
        </div>
        {items.length > 5 ? (
          <ActionButton variant="ghost" size="small" className="rv-missed-more" aria-expanded={open} onClick={() => setMoreWeek(open ? null : d!.week.start)} data-testid="missed-more-button">
            {open ? t(`${kk}.missed-less`) : t(`${kk}.missed-more`, { n: items.length - 5 })}
          </ActionButton>
        ) : null}
      </section>
    );
  }

  function gapCard() {
    return (
      <SurfacePanel tone="surface" className="rv-gap" data-testid="gap-week-card">
        <p className="rv-gap-fact">{t(`${base}.gap-week.${d!.week.kind === "this" ? "gap-note-current" : "gap-note-past"}`)}</p>
        {d!.lastRecord ? (
          <ActionButton variant="neutralWeak" size="medium" className="rv-last" onClick={() => d!.lastRecord && setWeek(d!.lastRecord)} data-testid="last-record-week-button">
            {t(`${base}.gap-week.last-record-week`)}
          </ActionButton>
        ) : null}
      </SurfacePanel>
    );
  }
}
