import type { ComponentProps } from "react";
import { ActionButton } from "@seed-design/react";

type Props = Omit<ComponentProps<typeof ActionButton>, "variant" | "size"> & {
  size?: "large" | "medium" | "small" | "xsmall";
  /** success = 저장 성공 — 회전이 사라지고 같은 자리에 체크가 그려진다 (design-rules 25절 #14). 글자 · 크기 · 색은 그대로 */
  status?: "success";
};

/** 주 행동 — SEED ActionButton brandSolid + 알약 모서리 · 바닥 가장자리 (글자색은 SEED 기본) */
export function BrandActionButton({ size = "large", className, status, children, ...rest }: Props) {
  return (
    <ActionButton variant="brandSolid" size={size} className={`brand-btn brand-btn-${size} ${className ?? ""}`} data-success={status === "success" ? "" : undefined} {...rest}>
      {status === "success" ? (
        <svg className="btn-check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.4 8.6l3.1 3.1 6.1-6.6" pathLength={1} />
        </svg>
      ) : null}
      {children}
    </ActionButton>
  );
}
