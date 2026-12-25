import { useEffect, useRef, type ReactNode } from "react";

/** 시작 흐름 모든 상태의 3층 틀 — 머리(고정) / 본문(세로 스크롤) / 발(고정, 주 버튼). 주 버튼은 내용 바로 뒤가 아니라 화면(tablet 은 카드) 바닥에 있다 (design-rules 18.4).
 *  본문이 넘쳐 발 뒤로 가려질 때만 발 위에 1px 선이 생긴다. */
export function StartFrame({ head, foot, children, className = "", lead }: { head?: ReactNode; foot?: ReactNode; children: ReactNode; className?: string; /** brand = 머리 없이 로고로 시작하는 첫 화면 */ lead?: "brand" }) {
  const scroller = useRef<HTMLDivElement>(null);
  const footEl = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const body = scroller.current;
    const foot2 = footEl.current;
    if (!body || !foot2) return;
    const sync = () => {
      const more = body.scrollHeight - body.clientHeight - body.scrollTop > 1;
      foot2.dataset.overflow = String(more);
    };
    sync();
    body.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(body);
    if (body.firstElementChild) ro.observe(body.firstElementChild);
    return () => {
      body.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [children]);
  return (
    <main className={`start-shell ${className}`}>
      <div className="start-frame" data-lead={lead} data-flow={head ? "true" : "false"}>
        {head ? <div className="start-bar">{head}</div> : null}
        <div className="start-scroll" ref={scroller}>{children}</div>
        {foot ? <div className="start-foot" ref={footEl} data-overflow="false">{foot}</div> : null}
      </div>
    </main>
  );
}
