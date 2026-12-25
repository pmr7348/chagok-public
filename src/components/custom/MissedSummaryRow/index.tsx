import { GlyphIcon } from "../GlyphIcon/index.tsx";

/** 놓친 일 한 줄 요약 행 — 누르면 아래 놓친 일 묶음으로 스크롤 (새 겹침 화면 없음). 보조 무게 (design-rules 2절 · custom-registry MissedSummaryRow) */
export function MissedSummaryRow({ count, label, ariaLabel, onPress }: { count: number; label: string; ariaLabel: string; onPress: () => void }) {
  if (count < 1) return null;
  return (
    <button type="button" className="missed-summary" aria-label={ariaLabel} onClick={onPress} data-testid="missed-summary-row">
      <span className="ms-dot" aria-hidden="true" />
      <span className="ms-tx">{label}</span>
      <GlyphIcon name="next" size={24} className="ms-chev" />
    </button>
  );
}
