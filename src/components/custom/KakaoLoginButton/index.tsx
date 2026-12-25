import type { ButtonHTMLAttributes } from "react";

/** 카카오 브랜드 가이드 고정 버튼 — 노란 면은 외부 규정 색(SEED 토큰 아님 · 이미지로 제공) */
export function KakaoLoginButton({ label, className, ...rest }: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`kakao-btn ${className ?? ""}`} {...rest}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="kakao-sym">
        <path
          fill="currentColor"
          d="M12 3.5C6.8 3.5 2.6 6.8 2.6 10.9c0 2.6 1.7 4.9 4.3 6.2l-1.1 4c-.1.3.3.6.6.4l4.7-3.1c.3 0 .6.1.9.1 5.2 0 9.4-3.3 9.4-7.4S17.2 3.5 12 3.5z"
        />
      </svg>
      <span>{label}</span>
    </button>
  );
}
