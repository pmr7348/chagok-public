import { useState, type AnimationEvent, type ReactNode } from "react";
import { currentNav, entryOn } from "../../../lib/motion.ts";

type Mode = "tab" | "push" | null;

/** 화면 이동 때 처음 한 번 정한다 — 주소 직접 열기 · ?state= 면 null(끝 상태 그대로).
 *  push 는 View Transitions 가 이미 움직이면(nav.vt) 래퍼는 가만히 있고, 없는 브라우저만 이 래퍼의 CSS 한 가지로 대신한다 (25.4) */
function modeAtMount(): Mode {
  const n = currentNav();
  if (!entryOn() || Date.now() - n.at > 2000) return null;
  if (n.intent === "tab") return "tab";
  if (n.intent === "push" && !n.vt) return "push";
  return null;
}

/** 화면 본문 래퍼 — 탭 사이 이동(#1)과 push 대체(#2). 머리 · 탭 바 · 레일은 이 밖이라 안 움직인다. 기본 CSS 가 끝 상태 */
export function MotionPage({ className = "", children }: { className?: string; children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(modeAtMount);
  return (
    <div
      className={`motion-page ${className}`}
      data-play={mode ?? undefined}
      onAnimationEnd={(e: AnimationEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) setMode(null);
      }}
    >
      {children}
    </div>
  );
}
