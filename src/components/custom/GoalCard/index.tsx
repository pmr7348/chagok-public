import type { ReactNode } from "react";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import type { GoalN } from "../../../lib/goalColor.ts";
import { iconFor, type Category } from "../../../lib/goalIcon.ts";
import { t } from "../../../lib/content.ts";
import { AchievementMeter } from "../AchievementMeter/index.tsx";

export type GoalInfo = { id: string; n: number; category?: Category; sampleId?: string | null; name: string; rate: number | null };

/** 목표 한 개 — 원형 배지 · 이름 · 기간 · 달성률(AchievementMeter compact). 색 띠 · 이모지 없음 */
export function GoalCard({
  variant,
  goal,
  period,
  rateLabel,
  rateCaption,
  rateAria,
  categoryLabel,
  categoryAria,
  selected = false,
  onOpen,
  menu,
  testid,
}: {
  variant: "list" | "header" | "header-readonly";
  goal: GoalInfo;
  period: string;
  rateLabel: string;
  /** list: 링 아래 작은 설명 (달성률) — 링 안 숫자가 무엇의 비율인지 */
  rateCaption?: string;
  rateAria?: string;
  /** 정보 머리에서 기간 앞에 두는 분야 이름 (goal-category-label) — 고르는 곳이 아니므로 조작처럼 안 보인다 */
  categoryLabel?: string;
  categoryAria?: string;
  selected?: boolean;
  onOpen?: () => void;
  menu?: ReactNode;
  testid?: string;
}) {
  const g = goal.n as GoalN;
  /** 예정이 없어 링 안이 「없음」뿐이면 아래 설명도 무엇이 없는지 알리는 라벨로 (rv-53) */
  const caption = rateCaption && goal.rate === null ? t("common.rate-none.label-plain") : rateCaption;
  const body = (
    <>
      <GlyphIcon name={iconFor(goal)} size={40} badge goal={g} />
      <span className="gc-tx">
        <strong className="gc-name">{goal.name}</strong>
        {categoryLabel ? (
          <span className="gc-meta">
            <span className="gd-category" data-testid="goal-category-label" aria-label={categoryAria}>{categoryLabel}</span>
            <span className="gc-dot" aria-hidden="true" />
            <span className="gc-period">{period}</span>
          </span>
        ) : (
          <span className="gc-period">{period}</span>
        )}
        {!rateCaption && variant === "list" ? <span className="gc-rate">{rateLabel}</span> : null}
      </span>
      {rateCaption ? (
        <AchievementMeter size="compact" value={goal.rate} goal={g} detail={rateLabel} showNumberInRing caption={caption} ariaLabel={rateAria} hidePct />
      ) : variant === "list" ? (
        <AchievementMeter size="compact" value={goal.rate} goal={g} showNumberInRing={false} hidePct ariaLabel={rateAria ?? rateLabel} />
      ) : (
        <AchievementMeter size="compact" value={goal.rate} goal={g} showNumberInRing={false} pctLabel={rateLabel} ariaLabel={rateAria} />
      )}
    </>
  );
  if (variant === "list")
    return (
      <div className={`goal-card goal-card-list g-${g}`} data-selected={selected}>
        <button type="button" className="gc-open" onClick={onOpen} data-testid={testid ?? "goal-card"}>
          {body}
        </button>
        {menu}
      </div>
    );
  return (
    <div className={`goal-card goal-card-${variant} ${variant === "header" ? "panel-hero" : ""} g-${g}`}>
      {body}
      {menu}
    </div>
  );
}
