/** 목표 색 8가지 — 배정 순서: 초록 → 주황 → 보라 → 청록 → 분홍 → 연두 → 노랑 → 파랑 (design-rules 5절) */
export type GoalN = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export const GOAL_COLORS: GoalN[] = [1, 2, 3, 4, 5, 6, 7, 8];
export type { GoalIcon } from "./goalIcon.ts";
/** 새 목표의 기본 색 = 다른 목표가 아직 쓰지 않는 색 중 순서상 첫 색 (모두 쓰면 처음부터 다시) */
export const firstFreeColor = (used: number[]): GoalN => GOAL_COLORS.find((n) => !used.includes(n)) ?? 1;
