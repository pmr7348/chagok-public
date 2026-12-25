import type { ReactNode } from "react";
import { Skeleton } from "@seed-design/react";

/** 월 카드 한 장 — 머리(월 이름 · 기간 + 월 평균 달성률 · 값 없음 표시) + 주 칸 4열 격자 슬롯. loading 이면 같은 틀의 자리 표시 */
export function WeekMonthCard({
  testid,
  name,
  period,
  rateLabel,
  rateValue,
  rateValueSr,
  ariaLabel,
  loading = false,
  children,
}: {
  testid?: string;
  name?: string;
  period?: string;
  /** 「평균 달성률」 또는 값 없음일 때의 「끝난 주에 예정 없음」 */
  rateLabel?: string;
  /** 숫자 글 · 값 없음 표시 */
  rateValue?: string;
  /** 값 없음일 때 낭독 전용 이름 (화면에는 rateValue 만) */
  rateValueSr?: string;
  ariaLabel?: string;
  loading?: boolean;
  children?: ReactNode;
}) {
  if (loading) {
    return (
      <section className="wmc" aria-hidden="true" data-testid={testid}>
        <header className="wmc-head">
          <Skeleton className="wmc-sk-name" />
          <Skeleton className="wmc-sk-rate" />
        </header>
        <div className="wmc-grid">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="wmc-sk-cell" />
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className="wmc" role="group" aria-label={ariaLabel} data-testid={testid}>
      <header className="wmc-head">
        <span className="wmc-title">
          <h2 className="wmc-name">{name}</h2>
          <span className="wmc-period">{period}</span>
        </span>
        <span className="wmc-rate">
          <span className="wmc-rate-label">{rateLabel}</span>
          {rateValueSr ? (
            <>
              <span className="wmc-rate-none" aria-hidden="true">{rateValue}</span>
              <span className="visually-hidden">{rateValueSr}</span>
            </>
          ) : (
            <b className="wmc-rate-value num">{rateValue}</b>
          )}
        </span>
      </header>
      <div className="wmc-grid">{children}</div>
    </section>
  );
}
