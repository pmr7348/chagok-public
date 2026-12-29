// 프로토타입 모의 서버의 저장소 — localStorage 에 저장 · 복원한다 (design-rules 22.5). 주소에 ?state= 가 있으면 저장값을 쓰지 않고 처음 값으로 연다
import { setWeekStartMode, type Weekday } from "../lib/dates.ts";
import type { GoalN } from "../lib/goalColor.ts";
import type { Category } from "../lib/goalIcon.ts";
export type CellState = "done" | "planned" | "missed";

export type PlacedBlock = { id: string; item: string; date: string; time: string | null; len: number; state: CellState };

export const db = {
  /** `${date}:${itemId}` → 완료 여부 덮어쓰기 */
  checks: new Map<string, boolean>(),
  /** `날짜:항목:칸 id`(id 없이 온 요청은 `날짜:항목`) → 처리 방식 */
  missedHandled: new Map<string, "moved" | "done" | "next-week">(),
  /** 주간 계획에서 새로 놓은 블록 · 옮긴 블록 · 취소한 블록 */
  addedBlocks: [] as PlacedBlock[],
  movedBlocks: new Map<string, string>(),
  /** 옮기며(또는 시간만) 바꾼 시간 — null = 시간 미정 */
  movedTimes: new Map<string, string | null>(),
  removedBlocks: new Set<string>(),
  confirmedWeeks: new Set<string>(),
  removedGoals: new Set<string>(),
  /** 목표 없음 상태로 시작했다 — 샘플 목표를 보이지 않는다 */
  startedEmpty: false,
  addedGoals: [] as { id: string; n: GoalN; category: Category; sampleId?: string | null; name: string; start: string; end: string }[],
  removedItems: new Set<string>(),
  /** 세부목표를 지울 때 함께 지워진 체크리스트 — 되돌리기용 */
  removedWith: new Map<string, string[]>(),
  /** 사용자가 새로 만든 세부목표 · 체크리스트 (온보딩 · 목표 상세에서 저장) */
  extraSubs: [] as { id: string; goal: string; name: string; start: string; end: string }[],
  extraChecklists: [] as { id: string; goal: string; sub: string; name: string; days: Weekday[]; count: number; from: string; start?: string | null; end?: string | null }[],
  /** 이름 · 기간 · 요일을 고친 값 (id → 덮어쓸 값) */
  edits: new Map<string, Record<string, unknown>>(),
  /** 배치 취소로 트레이에 돌아온 체크리스트 수 — `${주 첫날}|${체크리스트}` → 개수 */
  trayExtra: new Map<string, number>(),
  /** 온보딩이 정한 첫 배치 날짜 · 그 주 배치 수 (오늘보다 뒤면 today.not-started) */
  firstDate: null as string | null,
  firstCount: 0,
  weekStart: "mon" as "mon" | "sun",
};

const counters = new Map<string, number>();
/** 페이지(시나리오)를 연 뒤 같은 종류의 첫 요청만 실패하는 모의 오류 — 다시 시도하면 성공한다 */
export function flaky(key: string): boolean {
  const n = (counters.get(key) ?? 0) + 1;
  counters.set(key, n);
  return n === 1;
}
export function resetFlaky() {
  counters.clear();
}

// ── 저장 · 복원 (22.5) ─────────────────────────────────────────
const KEY = "chagok:db:v1";
let persisting = false;

type Packed = { __t: "map"; v: [unknown, unknown][] } | { __t: "set"; v: unknown[] };
const pack = (_k: string, v: unknown): unknown => (v instanceof Map ? ({ __t: "map", v: [...v] } as Packed) : v instanceof Set ? ({ __t: "set", v: [...v] } as Packed) : v);
const unpack = (_k: string, v: unknown): unknown => {
  const p = v as Packed | null;
  if (p && typeof p === "object" && "__t" in p) return p.__t === "map" ? new Map(p.v) : new Set(p.v);
  return v;
};

/** 저장값을 db 에 되살린다. ?reset=1 이면 지우고 처음 값으로, ?state= 가 있으면 저장 · 복원 모두 하지 않는다 */
export function initPersistence(search: string) {
  try {
    const q = new URLSearchParams(search);
    if (q.get("reset") === "1") localStorage.removeItem(KEY);
    if (q.has("state")) return;
    persisting = true;
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const saved = JSON.parse(raw, unpack) as Record<string, unknown>;
    Object.assign(db, saved);
    // 저장해 둔 주 시작 요일도 화면에 다시 적용한다 (C-19)
    setWeekStartMode(db.weekStart);
  } catch {
    // 저장소를 못 쓰면 메모리로만 돈다
  }
}

export function saveDb() {
  if (!persisting) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(db, pack));
  } catch {
    // 가득 찼거나 막혔으면 건너뛴다
  }
}
