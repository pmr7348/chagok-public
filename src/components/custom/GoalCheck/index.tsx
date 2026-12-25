import { useState } from "react";
import type { GoalN } from "../../../lib/goalColor.ts";

/** 목표 색으로 채워지는 원형 체크 — 터치 영역 48 안에 시각 원 32. 잠김(앞날)은 회색 테두리 */
export function GoalCheck({
  goal,
  checked,
  locked = false,
  label,
  onToggle,
  testid = "check-item-button",
}: {
  goal: GoalN;
  checked: boolean;
  locked?: boolean;
  label: string;
  onToggle?: () => void;
  testid?: string;
}) {
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-disabled={locked}
      aria-label={label}
      data-testid={testid}
      data-locked={locked}
      data-pop={pop}
      onAnimationEnd={() => setPop(false)}
      className={`goal-check g-${goal}`}
      onClick={() => {
        if (locked) return;
        // 눌림 때 한 번 1 → 1.12 → 1 (움직임 줄이기에서는 지속 시간이 0 이라 바로 끝난다)
        setPop(true);
        onToggle?.();
      }}
    >
      <i data-on={checked}>
        <svg className="chk-mark" viewBox="0 0 24 24" aria-hidden="true" data-on={checked}>
          <path d="M6.4 12.6l3.8 3.8 7.4-8.4" pathLength={1} />
        </svg>
      </i>
    </button>
  );
}
