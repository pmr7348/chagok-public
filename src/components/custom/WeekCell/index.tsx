import { GlyphIcon } from "../GlyphIcon/index.tsx";

export type WeekCellKind = "recorded" | "none" | "default-week" | "locked";
export type WeekLevel = 1 | 2 | 3 | 4 | 5;

/** 달성률 → 진하기 5단계 (0~19 · 20~39 · 40~59 · 60~79 · 80~100) — design-rules 24.4 */
export const levelOf = (rate: number): WeekLevel => (rate >= 80 ? 5 : rate >= 60 ? 4 : rate >= 40 ? 3 : rate >= 20 ? 2 : 1);

/** 돌아볼 주 고르기의 주 칸 한 개 — 5단 면 · 점선(기록 없음) · 실선(기본 주) · 굵은 선(지금 보는 주) · 이번 주 알약 · 잠긴 칸(진행 중).
 *  variant=swatch 는 범례 앞 12×12 견본(정보 표시 · 누르지 않음). 글자는 모두 화면이 문구 키로 넘긴다 */
export function WeekCell(
  props:
    | { variant: "swatch"; level?: WeekLevel; dashed?: boolean }
    | {
        variant?: "cell";
        kind: WeekCellKind;
        level?: WeekLevel;
        current?: boolean;
        thisWeek?: boolean;
        /** 「N주」 */
        name: string;
        /** 달성률 숫자 · 값 없음 표시 · 기본 주 「놓은 일 없음」 · 잠긴 칸 「진행 중」 */
        value: string;
        /** 「이번 주」 알약 글자 */
        thisWeekLabel?: string;
        ariaLabel: string;
        onSelect?: () => void;
        testid: string;
      },
) {
  if (props.variant === "swatch") {
    return <span className="wkc-swatch" data-level={props.dashed ? undefined : props.level} data-dashed={props.dashed ? "" : undefined} aria-hidden="true" />;
  }
  const { kind, level, current, thisWeek, name, value, thisWeekLabel, ariaLabel, onSelect, testid } = props;
  const locked = kind === "none" || kind === "locked";
  return (
    <button
      type="button"
      className="wkc"
      data-kind={kind}
      data-level={kind === "recorded" ? level : undefined}
      aria-disabled={locked ? "true" : undefined}
      aria-current={current ? "true" : undefined}
      aria-label={ariaLabel}
      onClick={() => {
        if (!locked) onSelect?.();
      }}
      data-testid={testid}
    >
      <span className="wkc-name">{name}</span>
      {kind === "locked" ? (
        <span className="wkc-lock">
          <GlyphIcon name="lock" size={16} />
          <span>{value}</span>
        </span>
      ) : kind === "default-week" ? (
        <span className="wkc-note">{value}</span>
      ) : (
        <span className="wkc-value num">{value}</span>
      )}
      {thisWeek && thisWeekLabel ? <span className="wkc-this">{thisWeekLabel}</span> : null}
    </button>
  );
}
