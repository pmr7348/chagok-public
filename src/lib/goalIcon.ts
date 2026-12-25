import type { GlyphName } from "../components/custom/GlyphIcon/index.tsx";

/** 목표 분야 5가지 — 한 이름은 한 값 (flows 「목표 분야 · 아이콘 규칙」) */
export type Category = "health" | "study" | "reading" | "life" | "other";
export const CATEGORIES: Category[] = ["health", "study", "reading", "life", "other"];

/** 아이콘 하나만 이름으로 부를 때의 값 — 깃발(goal)은 목표 탭 전용이라 목표 아이콘에서는 쓰지 않는다 (design-rules 24.2) */
export type GoalIcon = Exclude<GlyphName, "today" | "week" | "goal" | "review" | "account" | "clock" | "warn" | "prev" | "next" | "plus" | "close" | "lock">;

/** 목표에서 아이콘을 정하는 데 쓰는 값 — 샘플에서 시작했고 분야를 바꾸지 않았을 때만 sampleId 가 있다 */
export type GoalLook = { category?: Category | null; sampleId?: string | null };

/** 샘플 목표 8개의 고유 아이콘 (design-rules 24.2) */
const SAMPLE_ICON: Record<string, GoalIcon> = {
  english: "eng",
  running: "run",
  reading: "read",
  stretching: "stretch",
  certificate: "cert",
  writing: "write",
  morning: "morning",
  ledger: "ledger",
};

const CATEGORY_ICON: Record<Category, GoalIcon> = {
  health: "health",
  study: "study",
  reading: "read",
  life: "life",
  other: "target",
};

/** 목표 아이콘을 고르는 곳은 여기 한 곳이다 — sampleId 가 있으면 샘플 고유 아이콘, 없으면 분야 아이콘(분야 값이 없으면 기타 = 과녁) */
export function iconFor(goal: GoalLook): GoalIcon {
  if (goal.sampleId && SAMPLE_ICON[goal.sampleId]) return SAMPLE_ICON[goal.sampleId];
  return CATEGORY_ICON[goal.category ?? "other"];
}
