import mark from "../../../assets/brand/logo-mark.svg?raw";
import markMono from "../../../assets/brand/logo-mark-mono.svg?raw";

/** 로고 마크 — 진갈색 판 + 쌓인 칸 3개 + 새싹 (design-rules 1.2). 24 · 32 · 40 · 48 · 96 만 쓴다. mono 는 컬러가 번지는 자리(진갈색 면 등)용 */
export function BrandMark({ size = 40, variant = "color", className = "" }: { size?: 24 | 32 | 40 | 48 | 96; variant?: "color" | "mono"; className?: string }) {
  return <span className={`brand-mark sz-${size} ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: variant === "mono" ? markMono : mark }} />;
}
