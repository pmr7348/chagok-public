import { useEffect, useRef } from "react";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { CATEGORIES, iconFor, type Category } from "../../../lib/goalIcon.ts";
import { t } from "../../../lib/content.ts";
import { shake } from "../../../lib/motion.ts";

/** 분야 칩 한 개 — 위 분야 아이콘 20 · 아래 이름 (세로 칩 · design-rules 24.3 ①). 고른 모양 = 면 + 선 + 굵기 */
export function CategoryChip({ category, selected, onSelect }: { category: Category; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={selected} className="cat-chip" onClick={onSelect} data-testid={`goal-category-option-${category}`}>
      <GlyphIcon name={iconFor({ category })} size={20} />
      <span className="cat-chip-name">{t(`common.category.${category}`)}</span>
    </button>
  );
}

/** 분야 칩 줄 `goal-category-field` — 5개가 한 줄. value 가 null 이면 아무것도 고르지 않은 처음 상태 */
export function CategoryChips({ value, onChange, ariaLabel, focusFirst = 0, note, noteTestid }: { value: Category | null; onChange: (c: Category) => void; ariaLabel: string; /** 값이 바뀔 때마다 첫 칩으로 초점 (필수 안내가 뜰 때) */ focusFirst?: number; note?: string | null; noteTestid?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusFirst > 0) {
      box.current?.querySelector<HTMLElement>("button")?.focus();
      // #6 필수 칸 흔들림 — 분야 칩 줄이 좌우로 한 번. 안내문(role=alert)은 흔들림과 상관없이 즉시 나타난다
      shake(box.current);
    }
  }, [focusFirst]);
  return (
    <>
      <div className="cat-chips" role="radiogroup" aria-label={ariaLabel} ref={box} data-testid="goal-category-field">
        {CATEGORIES.map((c) => (
          <CategoryChip key={c} category={c} selected={value === c} onSelect={() => onChange(c)} />
        ))}
      </div>
      {note ? (
        <p className="cat-note" role="alert" data-testid={noteTestid ?? "goal-category-required-note"}>
          <GlyphIcon name="warn" size={16} />
          <span>{note}</span>
        </p>
      ) : null}
    </>
  );
}
