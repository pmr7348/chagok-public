import { useEffect, useRef, useState, type ReactNode } from "react";
import { reducedMotion } from "../../../lib/motion.ts";

/** 목록 줄 한 개의 펼침 · 접힘 (#5) — grid-template-rows 0fr ↔ 1fr + opacity. 처음 그려지는 줄은 enter=false 로 재생 없음 (방금 더한 줄만 true).
 *  present 가 false 가 되면 접힌 뒤 onExited 를 부른다 (reduced 면 바로) */
export function RowCollapse({
  present = true,
  enter = false,
  onExited,
  children,
  as: Tag = "div",
  className = "",
}: {
  present?: boolean;
  enter?: boolean;
  onExited?: () => void;
  children: ReactNode;
  as?: "div" | "li";
  className?: string;
}) {
  const [phase, setPhase] = useState<"entering" | "present" | "exiting">(enter && !reducedMotion() ? "entering" : "present");
  const ref = useRef<HTMLElement>(null);
  const done = useRef(onExited);
  done.current = onExited;
  useEffect(() => {
    if (present) {
      setPhase((p) => (p === "exiting" ? "present" : p)); // 삭제가 실패해 줄이 되돌아오면 다시 펼쳐진 상태로
      return;
    }
    if (reducedMotion()) {
      done.current?.();
      return;
    }
    setPhase("exiting");
  }, [present]);
  const shown = present ? phase : "exiting";
  return (
    <Tag
      ref={ref as never}
      className={`row-collapse ${className}`}
      data-phase={shown === "present" ? undefined : shown}
      onAnimationEnd={(e) => {
        if (e.target !== e.currentTarget) return;
        if (shown === "exiting") done.current?.();
        else setPhase("present");
      }}
    >
      <div className="rc-inner">
        <div className="rc-body">{children}</div>
      </div>
    </Tag>
  );
}
