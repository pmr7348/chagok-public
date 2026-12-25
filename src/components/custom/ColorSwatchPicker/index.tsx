import { t } from "../../../lib/content.ts";
import { GOAL_COLORS } from "../../../lib/goalColor.ts";

/** 목표 색 고르기 — 8색 · 원 지름 40 · 터치 48 · 상자 폭 440 이상이면 한 줄 8개, 아니면 4 × 2 (컨테이너 쿼리).
 *  선택 = 흰 체크 + 바깥 링(색만으로 전하지 않음) · 다른 목표가 쓰는 색에는 「사용 중」 점 + 접근 이름 (막지는 않는다) */
export function ColorSwatchPicker({
  value,
  onChange,
  labelledBy,
  usedBy = {},
}: {
  value: number;
  onChange: (n: number) => void;
  labelledBy?: string;
  /** 색 번호 → 그 색을 쓰는 목표 이름 */
  usedBy?: Record<number, string>;
}) {
  return (
    <div className="swatch-box">
      <div className="swatches" role="radiogroup" aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : t("common.goal-color.group-aria")}>
        {GOAL_COLORS.map((n) => {
          const color = t(`common.goal-color.${n}`);
          const user = usedBy[n];
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={user ? t("common.goal-color.aria-in-use", { color, goal: user }) : t("common.goal-color.aria", { name: color })}
              className={`swatch-hit g-${n}`}
              data-testid={`color-${n}`}
              onClick={() => onChange(n)}
            >
              <span className="swatch" data-on={value === n}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.4 12.6l3.8 3.8 7.4-8.4" />
                </svg>
                {user ? <i className="swatch-used" aria-hidden="true" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
