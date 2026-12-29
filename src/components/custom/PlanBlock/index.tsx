import type { CSSProperties, PointerEvent } from "react";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { t } from "../../../lib/content.ts";
import type { GoalN } from "../../../lib/goalColor.ts";
import { iconFor, type Category } from "../../../lib/goalIcon.ts";

export type PlanState = "done" | "planned" | "missed";
export type BlockData = { id: string; item: string; name: string; n: number; category?: Category; sampleId?: string | null; date: string; time: string | null; len: number; state: PlanState; goalId?: string; from?: string; to?: string; auto?: boolean };

/** 격자 위 배치 블록 — 색 = 목표 · 채움 = 완료 · 테두리 = 배치함 · 경고 점선 = 놓침 */
export function PlanBlock({
  block,
  narrow,
  fresh = false,
  order,
  ariaLabel,
  onOpen,
  drag,
}: {
  block: BlockData;
  narrow: boolean;
  fresh?: boolean;
  /** 주간 계획 완성 연출(#11)에서 이 블록이 앉기까지의 지연 — SEED d1(50ms)의 몇 배인지 (요일 → 위에서 아래 순서 · 간격은 상한 안으로 줄임) */
  order?: number;
  ariaLabel: string;
  onOpen: () => void;
  /** tablet 끌어 놓기 — 끌기 시작 · 끄는 중 이동량 */
  drag?: { onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void; offset: { dx: number; dy: number } | null };
}) {
  const n = block.n as GoalN;
  return (
    <button
      type="button"
      className={`plan-block g-${n} ${fresh ? "settle" : ""}`}
      data-state={block.state}
      data-narrow={narrow}
      // 완료한 칸의 창에는 옮기기가 없다(B-14) — 여는 방법(screens.json 겹침 화면)의 grid-block 은 고칠 수 있는 칸을 가리킨다
      data-testid={block.state === "done" ? "grid-block-done" : "grid-block"}
      data-block-id={block.id}
      aria-label={ariaLabel}
      data-dragging={drag?.offset ? true : undefined}
      data-draggable={drag ? true : undefined}
      style={{ ...(order !== undefined ? { animationDelay: `calc(var(--seed-duration-d1) * ${order})` } : null), ...(drag?.offset ? ({ transform: `translate(${drag.offset.dx}px, ${drag.offset.dy}px)` } as CSSProperties) : null) }}
      onPointerDown={drag?.onPointerDown}
      onClick={onOpen}
    >
      <strong>{block.name}</strong>
      <span className="pb-ft">
        {block.state !== "planned" ? <em className="pb-status">{t(block.state === "done" ? "common.block.status-done" : "common.block.status-missed")}</em> : null}
        <GlyphIcon name={iconFor(block)} size={narrow ? 16 : 24} badge goal={n} />
      </span>
    </button>
  );
}
