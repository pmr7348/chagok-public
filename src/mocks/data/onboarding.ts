// 온보딩 예시 목표 8개 — 예시 목표를 고르면 세부목표 4개 · 체크리스트 3개씩 · 권장 요일을 함께 추천한다
// 이름 · 세부목표 · 체크리스트 문구는 content.json `common.sample-goal.{id}.*` 키로만 읽는다 (코드에 문구 없음)
import { t } from "../../lib/content.ts";
import type { GoalN } from "../../lib/goalColor.ts";

export type SampleChecklist = { id: string; name: string; days: string[] };
export type SampleSub = { id: string; name: string; checklists: SampleChecklist[] };
export type SampleCategory = "health" | "study" | "reading" | "life";
export type SampleGoal = { id: string; n: GoalN; category: SampleCategory; name: string; subs: SampleSub[] };

// 요일 약식: 공백으로 구분한 영문 요일 (mon tue wed thu fri sat sun)
const MON_FRI = "mon tue wed thu fri";
type Plan = [string, string, string]; // 세부목표 하나의 체크리스트 3개 권장 요일 — 세부목표 4개가 한 목표

const DEFS: { id: string; n: GoalN; category: SampleCategory; days: Plan[] }[] = [
  { id: "english", n: 1, category: "study", days: [
    ["mon wed fri", "tue thu", "sun"], ["tue thu sat", "wed fri", "sun"], ["mon wed fri", "tue thu", "sat"], ["sat", "sun", "sun"],
  ] },
  { id: "running", n: 2, category: "health", days: [
    ["mon wed sat", "fri", "sat"], ["tue thu sun", "mon wed sat", "sat"], ["tue thu", "wed fri", "sun"], ["mon wed sat", "sun", "thu sun"],
  ] },
  { id: "reading", n: 3, category: "reading", days: [
    [MON_FRI, "sat sun", "tue thu"], ["fri sun", "mon wed", "sun"], ["sun", "sat", "sun"], ["sat", "sun", "sun"],
  ] },
  { id: "stretching", n: 4, category: "health", days: [
    ["mon wed fri", "tue thu", "sat sun"], ["mon wed fri", "tue thu", MON_FRI], ["tue thu", "mon wed", "sat"], ["mon wed fri", "tue thu sun", "sun"],
  ] },
  { id: "certificate", n: 5, category: "study", days: [
    ["mon", "mon", "sun"], ["mon wed fri", "tue thu", "sat"], ["tue thu sat", "wed fri", "sun"], ["sat", "sun", "sun"],
  ] },
  { id: "writing", n: 6, category: "life", days: [
    ["mon wed fri", "tue thu", "sat sun"], ["mon wed fri", "tue thu", "sun"], ["tue thu", "wed fri", "sun"], ["sat", "sun", "sun"],
  ] },
  { id: "morning", n: 7, category: "life", days: [
    ["mon wed fri", "tue thu", "sun"], ["tue thu sat", "mon wed fri", MON_FRI], ["mon wed fri", "sun tue thu", "mon wed"], ["mon wed fri", "tue thu", "sat"],
  ] },
  { id: "ledger", n: 8, category: "life", days: [
    [MON_FRI, "sat", "wed sun"], ["sun", "sat", "sun"], ["mon", "tue", "wed"], ["fri", "sat", "sun"],
  ] },
];

export const SAMPLE_GOALS: SampleGoal[] = DEFS.map((d) => ({
  id: d.id,
  n: d.n,
  category: d.category,
  name: t(`common.sample-goal.${d.id}.name`),
  subs: [1, 2, 3, 4].map((si) => ({
    id: `${d.id}-s${si}`,
    name: t(`common.sample-goal.${d.id}.sub-${si}.name`),
    checklists: [1, 2, 3].map((ci) => ({
      id: `${d.id}-s${si}c${ci}`,
      name: t(`common.sample-goal.${d.id}.sub-${si}.check-${ci}`),
      days: d.days[si - 1][ci - 1].split(" "),
    })),
  })),
}));

/** 직접 입력한 목표에 보여 주는 가장 가까운 예시의 추천 */
export const SIMILAR = SAMPLE_GOALS[1];
