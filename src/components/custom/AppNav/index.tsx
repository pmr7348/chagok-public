import { useLayoutEffect, useRef } from "react";
import { Link } from "../../../lib/router.tsx";
import { getLastPlanView } from "../../../lib/session.ts";
import { t } from "../../../lib/content.ts";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { BrandMark } from "../BrandMark/index.tsx";

export type Tab = "today" | "week-plan" | "goal-list" | "review";
const TABS: { id: Tab; img: "today" | "week" | "goal" | "review"; label: string }[] = [
  { id: "today", img: "today", label: "common.nav.today" },
  { id: "week-plan", img: "week", label: "common.nav.week-plan" },
  { id: "goal-list", img: "goal", label: "common.nav.goals" },
  { id: "review", img: "review", label: "common.nav.review" },
];

/** mobile = 하단 탭 바 4칸 · tablet = 왼쪽 레일 (로고 마크 · 4탭 · 맨 아래 아바타).
 *  현재 탭 = 2D 이중 톤 글리프 on(진갈색 선 + 옅은 노랑 면) + 굵은 라벨 + 선 없는 밝은 면 알약. 나머지 = 글리프 off(보조색 선 한 층) + 보조 라벨 (design-rules 13.3).
 *  탭 바는 자기 실제 높이를 --snackbar-region-offset 로 내보낸다 (토스트가 탭 바 위에 뜨는 데 쓴다) */
export function AppNav({ current, part }: { current: Tab; /** rail = 왼쪽 레일(본문 앞) · bar = 하단 탭 바(본문 뒤) — 초점 순서가 보이는 순서와 같도록 따로 놓는다 (wk-61) */ part: "rail" | "bar" }) {
  const bar = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = bar.current;
    const root = document.documentElement;
    if (!el) return;
    // SEED 토스트 영역은 자기 안쪽 style 로 --snackbar-region-offset 을 덮어쓰므로 (react-snackbar useSnackbar regionProps) bottom 을 직접 올린다 (wk-48)
    const region = () => document.querySelector<HTMLElement>(".toast-region");
    const set = () => {
      const r = region();
      if (el.offsetHeight) {
        root.style.setProperty("--snackbar-region-offset", `calc(${el.offsetHeight}px + var(--seed-dimension-x3))`);
        r?.style.setProperty("bottom", `calc(var(--seed-safe-area-bottom, 0px) + ${el.offsetHeight}px + var(--seed-dimension-x3))`);
      } else {
        root.style.removeProperty("--snackbar-region-offset");
        r?.style.removeProperty("bottom");
      }
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--snackbar-region-offset");
      region()?.style.removeProperty("bottom");
    };
  }, []);
  const items = (cls: string) =>
    TABS.map((tab) => {
      const on = tab.id === current;
      return (
        <Link key={tab.id} to={tab.id === "week-plan" && getLastPlanView() === "month" ? "/month-view" : `/${tab.id}`} className={`nav-tab ${cls}`} aria-current={on ? "page" : undefined} data-testid={`nav-${tab.id}`}>
          <GlyphIcon name={tab.img} size={24} />
          <span className="lb">{t(tab.label)}</span>
        </Link>
      );
    });
  if (part === "rail")
    return (
      <nav className="app-rail" aria-label={t("common.nav.label")}>
        <span className="rail-mark">
          <BrandMark size={40} />
        </span>
        {items("rail")}
        <span className="rail-gap" />
        <Link to="/settings" className="avatar-link" aria-label={t("common.nav.account")}>
          <GlyphIcon name="account" size={40} badge />
        </Link>
      </nav>
    );
  return (
      <nav className="app-tabbar" aria-label={t("common.nav.label")} ref={bar}>
        {items("bar")}
      </nav>
  );
}
