import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ActionButton, Icon, InlineBanner, ResponsiveDialog, Skeleton, Tabs } from "@seed-design/react";
import { getJson, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { TODAY, addDays, weekLabel, weekRangeText, weekStart, weekdayOf, yearOf } from "../../lib/dates.ts";
import { returnFocus } from "../../lib/focus.ts";
import { goBack, navigate, replaceBack, useLocation } from "../../lib/router.tsx";
import { usePageLock } from "../../lib/sheet.tsx";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { PlainShell } from "../../lib/shell.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { WeekCell, levelOf, type WeekCellKind } from "../../components/custom/WeekCell/index.tsx";
import { WeekMonthCard } from "../../components/custom/WeekMonthCard/index.tsx";
import ReviewScreen from "../review/index.tsx";

type Rate = number | null;
type Cell = { start: string; end: string; week: number; kind: "recorded" | "none" | "base" | "locked"; rate: Rate; thisWeek: boolean };
type Month = { key: string; year: number; month: number; lastWeek: number; average: Rate; cells: Cell[] };
type Years = { today: string; years: number[]; defaultWeek: { start: string; kind: "this" | "last" | "other" }; inProgress: boolean };

const b = "screens.week-picker";
const weekendNow = ["sat", "sun"].includes(weekdayOf(TODAY));

/** 돌아볼 주 고르기 — mobile 은 풀 페이지, tablet 은 돌아보기 위에 뜨는 가운데 큰 다이얼로그 (같은 주소 · 같은 data-testid) */
export default function WeekPickerScreen() {
  const tablet = useIsTablet();
  const loc = useLocation();
  const weekParam = loc.params.get("week");
  const viewingParam = weekParam ? weekStart(weekParam) : null;
  const yq = useFetch<Years>("/api/week-picker/years");
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<number, Month[]>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const bodyRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef<number | null>(null);

  const data = yq.data;
  // 기록이 없으면(연도 목록이 비면) 주 고르기를 열 수 없다 — 돌아보기로 돌려보낸다
  const noYears = !!data && data.years.length === 0;
  useEffect(() => {
    if (noYears) navigate("/review", { replace: true });
  }, [noYears]);
  const viewing = viewingParam ?? data?.defaultWeek.start ?? null;
  const initialYear = data && viewing ? (data.years.includes(yearOf(addDays(viewing, 3))) ? yearOf(addDays(viewing, 3)) : (data.years[0] ?? null)) : null;
  const year = pickedYear ?? initialYear;
  const months = year !== null ? cache[year] : undefined;
  const yearFailed = year !== null && !!failed[year];

  const loadYear = (y: number) => {
    setFailed((f) => ({ ...f, [y]: false }));
    getJson<{ year: number; months: Month[] }>(`/api/week-picker/months?year=${y}`)
      .then((r) => setCache((c) => ({ ...c, [y]: r.months })))
      .catch(() => setFailed((f) => ({ ...f, [y]: true })));
  };
  const requested = useRef(new Set<number>());
  useEffect(() => {
    if (year === null || requested.current.has(year)) return;
    requested.current.add(year);
    loadYear(year);
  }, [year]);

  // 열 때 지금 보는 주 칸을 본문 가운데로 · 연도 탭을 바꾸면 맨 위로 (애니메이션 없음)
  useLayoutEffect(() => {
    if (year === null || !months || scrolled.current === year) return;
    scrolled.current = year;
    const box = bodyRef.current;
    if (!box) return;
    const cur = box.querySelector<HTMLElement>('[aria-current="true"]');
    if (cur) cur.scrollIntoView({ block: "center" });
    else box.scrollTop = 0;
  }, [year, months]);

  const close = () => {
    returnFocus.chip = true;
    goBack(`/review${viewing ? `?week=${viewing}` : ""}`);
  };
  const choose = (start: string) => {
    returnFocus.chip = true;
    replaceBack(`/review?week=${start}`);
  };

  const yearsLoading = yq.loading && !data && !yq.error;
  const bodyLoading = !yearsLoading && !yq.error && year !== null && !months && !yearFailed;
  const titleKey = `${b}.default.title`;
  const isDefaultWeek = !!data && !!viewing && viewing === data.defaultWeek.start;
  const currentLabel = t(`${b}.default.current-${weekendNow ? "this" : "last"}`);
  const reasonText = t(`${b}.default.current-reason-same`, { week: weekLabel(data?.defaultWeek.start ?? weekStart(TODAY)) });

  // 기본 주를 알고 있고 지금 보는 주가 그 기본 주라 [이번 주로]/[지난주로]가 비활성일 때만 (연도 불러오는 중 · 연도 실패에서도 그린다 — 기본 주를 모르는 loading · 연도 목록 실패는 isDefaultWeek 가 거짓)
  const showReasonId = isDefaultWeek;
  const head = tablet ? (
    <header className="wpick-head wpick-head-dialog">
      <ResponsiveDialog.Title className="sub-title">{t(titleKey)}</ResponsiveDialog.Title>
      <ActionButton variant="ghost" size="small" layout="iconOnly" className="back-btn wpick-close" aria-label={t(`${b}.default.close-aria`)} onClick={close} data-testid="week-picker-back-button">
        <Icon svg={<GlyphIcon name="close" size={24} />} />
      </ActionButton>
    </header>
  ) : (
    <header className="sub-head wpick-head">
      <span className="sub-head-main">
        <ActionButton variant="ghost" size="small" layout="iconOnly" className="back-btn" aria-label={t(`${b}.default.back-aria`)} onClick={close} data-testid="week-picker-back-button">
          <Icon svg={<GlyphIcon name="prev" size={24} />} />
        </ActionButton>
        <h1 className="sub-title" data-testid="week-picker-title">{t(titleKey)}</h1>
      </span>
    </header>
  );

  const row = (
    <div className="wpick-row">
      <div className="wpick-tabs" data-testid="week-picker-year-tabs" role="presentation">
        {yearsLoading ? (
          <span className="wpick-tabs-sk" aria-hidden="true">
            <Skeleton className="wpick-sk-tab" />
            <Skeleton className="wpick-sk-tab" />
          </span>
        ) : data && year !== null ? (
          <Tabs.Root value={String(year)} onValueChange={(v) => setPickedYear(Number(v))} size="medium" triggerLayout="hug" aria-label={t(`${b}.default.year-tabs-aria`)}>
            <Tabs.List>
              {data.years.map((y) => (
                <Tabs.Trigger key={y} value={String(y)} data-testid={`week-picker-year-tab-${y}`} ref={y === year ? (el) => el?.scrollIntoView({ block: "nearest", inline: "nearest" }) : undefined}>
                  {t(`${b}.default.year-tab`, { year: y })}
                </Tabs.Trigger>
              ))}
              <Tabs.Indicator />
            </Tabs.List>
          </Tabs.Root>
        ) : null}
      </div>
      <ActionButton
        variant="neutralWeak"
        size="small"
        className="wpick-current"
        disabled={!data || isDefaultWeek}
        aria-describedby={showReasonId ? "wpick-current-reason" : undefined}
        onClick={() => data && choose(data.defaultWeek.start)}
        data-testid="week-picker-current-button"
      >
        {currentLabel}
      </ActionButton>
    </div>
  );
  const showReason = showReasonId;
  const reason = showReason ? (
    <p id="wpick-current-reason" className="wpick-reason" data-testid="week-picker-current-reason">{reasonText}</p>
  ) : null;

  const legendParts = t(`${b}.default.legend`).split(" · ");
  const legend = yearsLoading ? (
    <div className="wpick-legend" aria-hidden="true">
      <Skeleton className="wpick-sk-legend" />
    </div>
  ) : (
    <div className="wpick-legend" data-testid="week-picker-legend">
      <p className="wpick-legend-line">
        <span className="wpick-legend-item">
          <span className="wpick-swatches">
            {([1, 2, 3, 4, 5] as const).map((l) => (
              <WeekCell key={l} variant="swatch" level={l} />
            ))}
          </span>
          <span>{legendParts[0]}</span>
        </span>
        {legendParts[1] ? (
          <span className="wpick-legend-item">
            <WeekCell variant="swatch" dashed />
            <span>{legendParts[1]}</span>
          </span>
        ) : null}
      </p>
      {!weekendNow ? <p className="wpick-legend-line"><span>{t(`${b}.default.legend-in-progress`)}</span></p> : null}
    </div>
  );

  const cellKind = (c: Cell): WeekCellKind => (c.kind === "base" ? "default-week" : c.kind);
  const cellView = (c: Cell) => {
    const kind = cellKind(c);
    const name = t(`${b}.default.cell-week`, { week: c.week });
    const range = weekRangeText(c.start);
    const label = weekLabel(c.start);
    const value =
      kind === "recorded" ? t(`${b}.default.cell-rate`, { n: c.rate ?? 0 }) : kind === "default-week" ? t(`${b}.default.cell-base-note`) : kind === "locked" ? t(`${b}.default.cell-in-progress`) : t(`${b}.default.cell-none`);
    const aria =
      kind === "recorded" ? t(`${b}.default.cell-aria`, { week: label, range, n: c.rate ?? 0 }) : kind === "default-week" ? t(`${b}.default.cell-aria-base`, { week: label, range }) : kind === "locked" ? t(`${b}.default.cell-aria-in-progress`, { week: label, range }) : t(`${b}.default.cell-aria-none`, { week: label, range });
    return (
      <WeekCell
        key={c.start}
        kind={kind}
        level={c.rate === null ? undefined : levelOf(c.rate)}
        current={c.start === viewing}
        thisWeek={c.thisWeek}
        name={name}
        value={value}
        thisWeekLabel={t(`${b}.default.cell-this-week`)}
        ariaLabel={aria}
        onSelect={() => choose(c.start)}
        testid={`week-picker-cell-${c.start}`}
      />
    );
  };

  let content;
  if (yearsLoading || bodyLoading) {
    content = (
      <div className="wpick-months" role="status" aria-busy="true" data-testid="loading">
        <span className="visually-hidden">{yearsLoading ? t(`${b}.loading.label`) : t(`${b}.year-loading.label`, { year: year ?? "" })}</span>
        <WeekMonthCard loading />
        <WeekMonthCard loading />
      </div>
    );
  } else if (yq.error || yearFailed) {
    const retry = () => {
      if (yq.error) {
        requested.current.clear();
        yq.reload();
      } else if (year !== null) loadYear(year);
    };
    content = (
      <InlineBanner.Root variant="criticalWeak" className="wpick-error" data-testid="week-picker-year-error" role="alert">
        <InlineBanner.Content>
          <InlineBanner.Description>{yq.error || year === null ? t(`${b}.error.title-error`) : t(`${b}.error.title-error-year`, { year })}</InlineBanner.Description>
          <InlineBanner.Link className="wpick-retry" onClick={retry} data-testid="week-picker-retry-button">
            {t(`${b}.error.retry`)}
          </InlineBanner.Link>
        </InlineBanner.Content>
      </InlineBanner.Root>
    );
  } else {
    content = (
      <div className="wpick-months">
        {(months ?? []).map((m) => {
          const none = m.average === null;
          return (
            <WeekMonthCard
              key={m.key}
              testid={`week-picker-month-${m.key}`}
              name={t(`${b}.default.month-title`, { month: m.month })}
              period={t(`${b}.default.month-weeks`, { last: m.lastWeek })}
              rateLabel={t(`${b}.default.month-rate-label`)}
              rateValue={none ? t(`${b}.default.month-rate-none`) : t(`${b}.default.month-rate`, { n: m.average ?? 0 })}
              rateValueSr={none ? t(`${b}.default.month-rate-none-label`) : undefined}
              ariaLabel={none ? t(`${b}.default.month-none-aria`, { month: m.month }) : t(`${b}.default.month-aria`, { month: m.month, n: m.average ?? 0 })}
            >
              {m.cells.map(cellView)}
            </WeekMonthCard>
          );
        })}
      </div>
    );
  }

  const inner = (
    <>
      <div className="wpick-fixed">
        {head}
        {row}
        {reason}
        {legend}
      </div>
      <div className="wpick-body" ref={bodyRef}>{content}</div>
    </>
  );

  usePageLock(tablet);
  if (!tablet) {
    return (
      <PlainShell className="wpick-page">
        <div className="wpick">{inner}</div>
      </PlainShell>
    );
  }
  return (
    <>
      <ReviewScreen />
      <ResponsiveDialog.Root open onOpenChange={(o) => { if (!o) close(); }}>
        <ResponsiveDialog.Backdrop />
        <ResponsiveDialog.Positioner>
          <ResponsiveDialog.Content className="sheet wpick-dialog" data-testid="week-picker-dialog">
            <div className="wpick">{inner}</div>
          </ResponsiveDialog.Content>
        </ResponsiveDialog.Positioner>
      </ResponsiveDialog.Root>
    </>
  );
}
