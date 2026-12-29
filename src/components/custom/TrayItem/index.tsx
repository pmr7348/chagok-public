import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { ActionButton } from "@seed-design/react";
import type { GoalN } from "../../../lib/goalColor.ts";
import { iconFor, type Category } from "../../../lib/goalIcon.ts";

export type TrayEntry = { id: string; item: string; name: string; n: number; category?: Category; sampleId?: string | null; total: number; placed: number; carried: boolean; goalId?: string; from?: string; to?: string };

/** 미배치 항목 카드 — 이름 · 배치 횟수 · [놓기]. 목표 색은 가장자리 띠가 아니라 원형 배지로. 누르는 곳은 [놓기] 하나(Tab 한 번) */
export function TrayItem({
  entry,
  countLabel,
  carriedLabel,
  placeLabel,
  onPlace,
}: {
  entry: TrayEntry;
  countLabel: string;
  carriedLabel: string;
  placeLabel: string;
  onPlace: () => void;
}) {
  const n = entry.n as GoalN;
  return (
    <div className={`tray-item panel g-${n}`} data-testid="tray-card" data-tray-id={entry.id}>
      <GlyphIcon name={iconFor(entry)} size={40} badge goal={n} />
      <span className="tt">
        <strong id={`tray-name-${entry.id}`}>{entry.name}</strong>
        <span>{countLabel}</span>
      </span>
      {entry.carried ? <span className="tag">{carriedLabel}</span> : null}
      <ActionButton variant="neutralWeak" size="small" className="tray-go" id={`tray-go-${entry.id}`} aria-labelledby={`tray-go-${entry.id} tray-name-${entry.id}`} onClick={onPlace} data-testid="tray-item">
        {placeLabel}
      </ActionButton>
    </div>
  );
}
