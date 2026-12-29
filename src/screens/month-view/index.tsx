import { rateAriaText, rateText, type Rate } from "../../lib/rate.ts";
import { useEffect, useState } from "react";
import { ActionButton, Icon, SegmentedControl } from "@seed-design/react";
import { useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { TODAY, dateLong, dateShort, monthOf, yearOf } from "../../lib/dates.ts";
import { focusHeadingSoon } from "../../lib/focus.ts";
import { navigate, useLocation } from "../../lib/router.tsx";
import { setLastPlanView } from "../../lib/session.ts";
import { planView, weekForMonth, weekPath, writeParams } from "../../lib/planView.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { useSwap } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { AchievementMeter } from "../../components/custom/AchievementMeter/index.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { MonthGrid, type MonthDay } from "../../components/custom/MonthGrid/index.tsx";
import type { GoalN } from "../../lib/goalColor.ts";
import { iconFor, type Category } from "../../lib/goalIcon.ts";
import { GridLegend } from "../../lib/legend.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";

type MonthData = {
  today: string;
  month: string;
  empty: boolean;
  days: Record<string, MonthDay & { rate: Rate; items: { name: string; n: number; category?: Category; sampleId?: string | null; done: boolean; time?: string | null }[] }>;
};

const shiftMonth = (month: string, n: number) => {
  const d = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

export default function MonthViewScreen() {
  const loc = useLocation();
  // 보던 달 · 고른 날은 주소 ?month= · ?date= 에 둔다 (B-20)
  const [month, setMonth] = useState(() => loc.params.get("month") ?? TODAY.slice(0, 7));
  const q = useFetch<MonthData>(`/api/month?month=${month}`);
  const tablet = useIsTablet();
  // phone 의 날짜 요약은 시트라서 돌아왔을 때 저절로 열지 않는다
  const [picked, setPicked] = useState<string | null>(() => (tablet ? (loc.params.get("date") ?? planView.date) : null));
  const data = q.data;
  // #12 월 넘기기 — 바뀐 달 격자가 넘긴 방향 옆에서 들어온다 (머리 · 화살표는 안 움직임)
  useSwap(data?.month ?? null, () => document.querySelector(".mv"));
  useEffect(() => {
    setLastPlanView("month");
  }, []);
  // tablet 은 날짜 요약이 오른쪽에 늘 보이므로 처음부터 오늘(없으면 그 달 1일)이 선택돼 있다
  const selected = picked && picked.slice(0, 7) === month ? picked : tablet ? (month === TODAY.slice(0, 7) ? TODAY : `${month}-01`) : null;
  const setSelected = (d: string | null) => {
    if (d) planView.date = d; // 시트를 닫아도 「고른 날」은 남는다 — [주] 전환이 그 주를 연다
    setPicked(d);
  };
  useEffect(() => {
    if (new URLSearchParams(location.search).has("state")) return;
    const here = month === TODAY.slice(0, 7) ? null : month;
    planView.month = here;
    if (planView.date && planView.date.slice(0, 7) !== month) planView.date = null;
    writeParams({ month: here, date: tablet && picked && picked.slice(0, 7) === month ? picked : null });
  }, [month, picked, tablet]);
  const toWeek = () => {
    planView.week = weekForMonth(month, planView.date);
    navigate(weekPath(planView.week));
  };
  const base = "screens.month-view";

  const toggle = (
    <SegmentedControl.Root defaultValue="month" aria-label={t("common.view.label")} onValueChange={(v) => v === "week" && toWeek()}>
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

  if (q.error)
    return (
      <AppShell current="week-plan" wide title={t(`${base}.default.screen-title`)}>
        <SkeletonScreen title={t(`${base}.default.screen-title`)}><ErrorState screen="month-view" onRetry={q.reload} /></SkeletonScreen>
      </AppShell>
    );
  if (!data)
    return (
      <AppShell current="week-plan" wide title={t(`${base}.default.screen-title`)}>
        <SkeletonScreen title={t(`${base}.default.screen-title`)}><SkeletonRows label={t(`${base}.loading.label`)} panels={["grid"]} className="sk-month" /></SkeletonScreen>
      </AppShell>
    );
  const first = `${month}-01`;
  const headNav = (
    <>
        <section className="wp-head">
          <h1 className="h1 h1-tab">{t(`${base}.default.screen-title`)}</h1>
          <div className="wp-ctl">
            {month !== TODAY.slice(0, 7) ? (
              <ActionButton variant="neutralWeak" size="xsmall" className="today-chip" onClick={() => { setMonth(TODAY.slice(0, 7)); setPicked(null); focusHeadingSoon(); }} data-testid="today-chip">
                {t(`${base}.default.today-chip`)}
              </ActionButton>
            ) : null}
            {toggle}
          </div>
        </section>
        <div className="wp-nav">
          <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t(`${base}.default.month-prev`)} onClick={() => setMonth(shiftMonth(month, -1))} data-testid="month-prev">
            <Icon svg={<GlyphIcon name="prev" size={24} />} />
          </ActionButton>
          <b className="wp-range num">{t(`${base}.default.month-label`, { year: yearOf(first), month: monthOf(first) })}</b>
          <ActionButton variant="neutralOutline" size="small" layout="iconOnly" className="wk-step" aria-label={t(`${base}.default.month-next`)} onClick={() => setMonth(shiftMonth(month, 1))} data-testid="month-next">
            <Icon svg={<GlyphIcon name="next" size={24} />} />
          </ActionButton>
        </div>
    </>
  );
  if (data.empty)
    return (
      <AppShell current="week-plan" wide title={t(`${base}.default.screen-title`)}>
        <div className="mv">{headNav}</div>
        <div className="td-state">
          <StateArt
            kind="empty"
            asset="hero-empty-box"
            title={t(`${base}.empty.state-title`)}
            description={t(`${base}.empty.state-desc`)}
            action={
              <BrandActionButton size="large" onClick={() => navigate("/week-plan")} data-testid="open-week-plan-button">
                {t(`${base}.empty.open-week-plan`)}
              </BrandActionButton>
            }
          />
        </div>
      </AppShell>
    );

  const sel = selected ? data.days[selected] : null;
  const total = sel?.items.length ?? 0;
  const done = sel?.items.filter((i) => i.done).length ?? 0;
  // 앞날은 오늘 화면(future-day)과 같이 「달성률 · 예정 n개」로 — 완료 수를 쓰지 않는다 (wk-54)
  const future = !!selected && selected > data.today;
  const previewBody =
    sel && total > 0 ? (
      <>
        <AchievementMeter size="large" value={sel.rate} label={sel.rate === null ? rateText(null, dateShort(selected!), () => "") : future ? t(`${base}.default.day-preview-sheet.rate-future`) : t(`${base}.default.day-preview-sheet.rate`, { n: sel.rate })} detail={sel.rate === null ? undefined : future ? t(`${base}.default.day-preview-sheet.count-future`, { total }) : t(`${base}.default.day-preview-sheet.count`, { total, done })} ariaLabel={rateAriaText(sel.rate, dateShort(selected!), undefined, (n) => t("common.format.percent", { n }))} />
        <ul className="rows rows-plain">
          {sel.items.map((i, idx) => (
            <li key={idx} className={`row g-${i.n}`} data-done={i.done} data-missed={!i.done && selected! < data.today ? true : undefined}>
              <GlyphIcon name={iconFor(i)} size={28} badge goal={i.n as GoalN} />
              <span className="row-tx">
                <strong>{i.name}</strong>
                {!i.done && selected! < data.today ? <span className="row-missed"><b className="lg-cell" data-k="missed" data-small />{t("common.block.status-missed")}</span> : null}
              </span>
              <span className="mv-time num">{fmtTime(i.time) ?? t(`${base}.default.day-preview-sheet.time-unset`)}</span>
            </li>
          ))}
        </ul>
      </>
    ) : (
      <p className="sec-sub">{t(`${base}.default.day-preview-sheet.preview-empty`)}</p>
    );
  const previewActions = (
    <div className="sheet-actions">
      <ActionButton variant="neutralWeak" size="large" onClick={() => selected && navigate(`/week-plan?week=${selected}`)} data-testid="plan-week-button">
        {t(`${base}.default.day-preview-sheet.plan-week-button`)}
      </ActionButton>
      <BrandActionButton size="large" onClick={() => selected && navigate(`/today?date=${selected}`)} data-testid="view-day-button">
        {t(`${base}.default.day-preview-sheet.view-day-button`)}
      </BrandActionButton>
    </div>
  );
  const grid = (
    <SurfacePanel tone="hero" className="mv-panel" data-swap-area>
      <MonthGrid
        month={month}
        max={tablet ? 5 : 3}
        days={data.days}
        today={data.today}
        selected={selected ?? undefined}
        onSelect={setSelected}
        cellLabel={(d, n) => t(`${base}.default.date-cell-aria`, { date: dateShort(d), n })}
        moreLabel={(n) => t(`${base}.default.more`, { n })}
        moreAria={(n) => t(`${base}.default.more-aria`, { n })}
      />
      <GridLegend small more={t(`${base}.default.legend-more`)} />
    </SurfacePanel>
  );
  return (
    <AppShell current="week-plan" wide title={t(`${base}.default.screen-title`)}>
      <div className="mv">
        {headNav}
        {tablet ? (
          <div className="mv-split">
            {grid}
            <SurfacePanel className="mv-side">
              <section data-testid="day-preview-sheet" aria-label={selected ? dateLong(selected) : undefined}>
                <h2 className="sec-title">{selected ? t(`${base}.default.day-preview-sheet.title`, { date: dateLong(selected) }) : ""}</h2>
                {previewBody}
                {previewActions}
              </section>
            </SurfacePanel>
          </div>
        ) : (
          grid
        )}
      </div>
      {tablet ? null : (
        <Sheet
          open={!!selected}
          onOpenChange={(o) => !o && setSelected(null)}
          testid="day-preview-sheet"
          title={selected ? t(`${base}.default.day-preview-sheet.title`, { date: dateLong(selected) }) : ""}
          footer={previewActions}
        >
          {previewBody}
        </Sheet>
      )}
    </AppShell>
  );
}
