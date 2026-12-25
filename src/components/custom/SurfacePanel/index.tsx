import type { HTMLAttributes } from "react";

/** 면 단위. hero = 흰 면 + 갈색 2px 테두리 + 바닥 가장자리(화면당 주인공 1개만) · surface = 흰 면(층 1) + 연한 1px 선 · cell = 크림 안쪽 칸(층 2) — design-rules 1.1 */
export function SurfacePanel({ tone = "surface", className = "", ...rest }: { tone?: "hero" | "surface" | "cell" } & HTMLAttributes<HTMLDivElement>) {
  return <div className={`panel panel-${tone} ${className}`} {...rest} />;
}
