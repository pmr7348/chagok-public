import type { ReactNode } from "react";

/** 요약 화면 체크리스트의 요일 표시 칩 (조작 아님 · design-rules 22.3) — 선 없는 작은 면 */
export function DayTagList({ children }: { children: ReactNode }) {
  return (
    <span className="day-tags" role="list">
      {children}
    </span>
  );
}

export function DayTag({ children }: { children: ReactNode }) {
  return (
    <span className="day-tag" role="listitem">
      {children}
    </span>
  );
}
