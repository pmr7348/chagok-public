import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ActionButton, Icon, Skeleton } from "@seed-design/react";
import { t } from "./content.ts";
import { entryOn, reducedMotion, tokenMs } from "./motion.ts";
import { Link, navigate } from "./router.tsx";
import { AppNav, type Tab } from "../components/custom/AppNav/index.tsx";
import { BrandMark } from "../components/custom/BrandMark/index.tsx";
import { GlyphIcon } from "../components/custom/GlyphIcon/index.tsx";
import { StateArt } from "../components/custom/StateArt/index.tsx";
import { BrandActionButton } from "../components/custom/BrandActionButton/index.tsx";
import { MotionPage } from "../components/custom/MotionPage/index.tsx";

/** 탭 화면 틀 — mobile: 두 줄 머리(로고 · 아바타 / 조작) + 하단 탭 바 · tablet: 왼쪽 레일 */
export function AppShell({ current, title, controls, back, wide = false, children }: { current: Tab; title?: string; controls?: ReactNode; back?: { label: string; to: string }; /** tablet 에서 콘텐츠 좌우 여백을 줄여 7열 격자가 잘리지 않게 (주간 계획) */ wide?: boolean; children: ReactNode }) {
  return (
    <div className="app-shell">
      <AppNav current={current} part="rail" />
      <main className="app-main">
        <header className="app-head">
          <div className="app-head-top">
            {back ? (
              <span className="app-brand">
                <BackButton label={back.label} to={back.to} />
                <b>{title ?? t("common.brand.name")}</b>
              </span>
            ) : (
              <span className="app-brand">
                <BrandMark size={32} />
                <b className={title ? undefined : "brand-word"}>{title ?? t("common.brand.name")}</b>
              </span>
            )}
            <Link to="/settings" className="avatar-link" aria-label={t("common.nav.account")}>
              <GlyphIcon name="account" size={40} badge />
            </Link>
          </div>
          {controls ? <div className="app-head-ctl">{controls}</div> : null}
        </header>
        <MotionPage className={`app-page ${wide ? "app-page-wide" : ""}`}>{children}</MotionPage>
      </main>
      <AppNav current={current} part="bar" />
    </div>
  );
}

/** 탭 없는 화면(설정 · 탈퇴 · 약관 · 안내 · 시작) 틀 */
export function PlainShell({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <main className={`plain-shell ${className}`}>
      <MotionPage className="plain-page">{children}</MotionPage>
    </main>
  );
}

export function BackButton({ label, to, onClick }: { label: string; to?: string; onClick?: () => void }) {
  return (
    <ActionButton
      variant="ghost"
      size="small"
      layout="iconOnly"
      className="back-btn"
      aria-label={label}
      onClick={() => {
        onClick?.();
        if (to) navigate(to);
      }}
      data-testid="back-button"
    >
      <Icon svg={<GlyphIcon name="prev" size={24} />} />
    </ActionButton>
  );
}

/** 하위 화면 머리 — [뒤로 + 제목] 한 줄, 뒤로 버튼의 눈에 보이는 왼쪽 끝이 본문 왼쪽 선에 맞는다 (design-rules 2.1) */
export function SubHeader({ back, title, onBack, to, trailing }: { back: string; title: string; onBack?: () => void; to?: string; trailing?: ReactNode }) {
  return (
    <header className="sub-head">
      <span className="sub-head-main">
        <BackButton label={back} onClick={onBack} to={to} />
        <h1 className="sub-title">{title}</h1>
      </span>
      {trailing}
    </header>
  );
}

/** 오류 — 3D 한 점(hero-plug) + 원인 한 줄 + [다시 시도] 하나 */
export function ErrorState({ screen, onRetry, keys }: { screen: string; onRetry: () => void; keys?: { title: string; desc: string; retry: string } }) {
  const title = keys?.title ?? `screens.${screen}.error.title`;
  const desc = keys?.desc ?? `screens.${screen}.error.description`;
  const retry = keys?.retry ?? `screens.${screen}.error.retry`;
  return (
    <StateArt
      kind="error"
      asset="hero-plug"
      title={t(title)}
      description={t(desc)}
      action={
        <BrandActionButton size="large" onClick={onRetry} data-testid="retry-button">
          {t(retry)}
        </BrandActionButton>
      }
    />
  );
}

/** 로딩 화면 머리 제목 — default 와 같은 제목을 실제로 그린다 (design-rules 11.2). tablet 은 머리 줄이 없어 본문 첫 줄 h1, mobile 은 AppShell 머리가 제목이라 always 일 때만 */
export function SkeletonScreen({ title, always = false, children }: { title: string; always?: boolean; children: ReactNode }) {
  return (
    <div className="sk-screen">
      <h1 className={always ? "h1" : "h1 h1-tab"}>{title}</h1>
      {children}
    </div>
  );
}

/** 로딩 — 채워졌을 때와 같은 틀(패널) 안에 SEED Skeleton 을 실제 줄 크기로. 주 행동 없음.
 *  panels: 패널마다 줄 수 · 첫 값이 ring 이면 링 + 두 줄 (달성률 패널) */
export function SkeletonRows({ label, panels = [1, 3, 3], className = "", plain = false }: { label: string; panels?: (number | "ring" | "grid" | "text")[]; className?: string; plain?: boolean }) {
  const node = useRef<HTMLDivElement | null>(null);
  // #3 로딩 → 내용: 150ms(d3) 안에 끝나면 Skeleton 을 아예 그리지 않는다. 앱 안 이동일 때만 — 주소 직접 열기 · ?state=loading 은 바로 그려 정지 캡처가 된다
  const [wait] = useState(() => entryOn());
  const [late, setLate] = useState(!wait);
  useEffect(() => {
    if (!wait) return;
    const id = window.setTimeout(() => setLate(true), tokenMs("d3"));
    return () => window.clearTimeout(id);
  }, [wait]);
  const shown = useRef(false);
  shown.current = late;
  // 사라질 때: 그려졌던 Skeleton 은 사본으로 남아 200ms 투명해지고, 들어오는 내용은 같은 시간 불투명해진다 (교차 페이드 · 이동 없음)
  useLayoutEffect(
    () => () => {
      const el = node.current;
      if (!el || !shown.current || !entryOn() || reducedMotion()) return;
      const frame = el.closest<HTMLElement>(".sk-screen") ?? el;
      const rect = frame.getBoundingClientRect();
      const ghost = frame.cloneNode(true) as HTMLElement;
      ghost.querySelectorAll("[data-testid]").forEach((n) => n.removeAttribute("data-testid"));
      [ghost, ...ghost.querySelectorAll<HTMLElement>("[role],[aria-busy]")].forEach((n) => {
        n.removeAttribute("role");
        n.removeAttribute("aria-busy");
      });
      ghost.setAttribute("aria-hidden", "true");
      ghost.classList.add("sk-ghost");
      ghost.style.top = `${rect.top + window.scrollY}px`;
      ghost.style.left = `${rect.left + window.scrollX}px`;
      ghost.style.width = `${rect.width}px`;
      document.body.appendChild(ghost);
      const drop = () => ghost.remove();
      ghost.addEventListener("animationend", drop);
      window.setTimeout(drop, tokenMs("d4") * 2);
      const host = el.closest<HTMLElement>(".app-page, .plain-page, .gl-right, .gl-single, .start-scroll");
      if (host) {
        host.setAttribute("data-fadein", "true");
        window.setTimeout(() => host.removeAttribute("data-fadein"), tokenMs("d4") + tokenMs("d1"));
      }
    },
    [],
  );
  return (
    <div ref={(n) => { if (n) node.current = n; }} className={`skeleton-rows ${className}`} role="status" aria-busy="true" data-testid="loading" data-wait={!late}>
      <span className="visually-hidden">{label}</span>
      {panels.map((p, i) => (
        <div key={i} className={plain ? "sk-block" : "panel sk-panel"} aria-hidden="true">
          {p === "grid" ? (
            <>
              <Skeleton className="sk-line sk-line-title" />
              <div className="sk-grid">
                {Array.from({ length: 35 }, (_, k) => (
                  <Skeleton key={k} className="sk-cell" radius="16" />
                ))}
              </div>
            </>
          ) : p === "text" ? (
            <>
              <Skeleton className="sk-line sk-line-title" />
              {Array.from({ length: 8 }, (_, k) => (
                <Skeleton key={k} className={k % 4 === 3 ? "sk-line sk-line-short" : "sk-line"} />
              ))}
            </>
          ) : p === "ring" ? (
            <div className="sk-meter">
              <Skeleton className="sk-ring" radius="full" />
              <div className="sk-lines">
                <Skeleton className="sk-line sk-line-title" />
                <Skeleton className="sk-line" />
              </div>
            </div>
          ) : (
            <>
              <Skeleton className="sk-line sk-line-title" />
              {Array.from({ length: p }, (_, k) => (
                <div key={k} className="sk-item">
                  <Skeleton className="sk-dot" radius="full" />
                  <div className="sk-lines">
                    <Skeleton className="sk-line" />
                    <Skeleton className="sk-line sk-line-short" />
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
