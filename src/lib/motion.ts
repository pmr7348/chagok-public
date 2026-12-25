import { useCallback, useLayoutEffect, useRef, useState } from "react";

// 생동감 묶음(design-rules 25절) 공통 도우미 — 값은 모두 SEED duration · timing-function 토큰을 읽어 쓴다 (직접 ms 없음)

export type Intent = "tab" | "push" | "back" | "swap-next" | "swap-prev" | "step-next" | "step-prev" | "none";

export const reducedMotion = (): boolean => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 앱 안 이동 상태 — 주소 직접 열기 · 새로고침 · ?state= 로 열렸을 때는 처음 이동 전까지 entry 가 꺼져 있어 진입 연출이 없다 (25.1 ①) */
const nav = { entry: false, id: 0, intent: "none" as Intent, at: 0, vt: false, lastArt: null as string | null };

export const entryOn = (): boolean => nav.entry && !reducedMotion();
export const currentNav = () => nav;

/** 앱 안 이동을 알린다 — replace 이동(첫 화면 보내기 · 로그인 가드)은 entry 를 켜지 않는다 */
export function beginNav(intent: Intent, opts: { enable: boolean; vt: boolean }) {
  if (opts.enable) nav.entry = true;
  nav.id += 1;
  nav.intent = intent;
  nav.at = Date.now();
  nav.vt = opts.vt;
  nav.lastArt = null;
}

/** 이 화면이 다른 화면에서 들어와 열렸는가 (#13 review 열림) — 마운트 때 한 번 정한다 */
export function arrivedByNav(): boolean {
  return entryOn() && nav.intent !== "none" && nav.intent !== "back" && Date.now() - nav.at < 4000;
}
export function useArrival(): boolean {
  const [v] = useState(arrivedByNav);
  return v;
}

/** 큰 3D 그림 등장(#15) — 같은 화면 · 같은 그림이 재시도로 다시 그려질 때는 건너뛴다 */
export function artShouldPlay(key: string): boolean {
  if (!entryOn()) {
    nav.lastArt = key;
    return false;
  }
  const same = nav.lastArt === key;
  nav.lastArt = key;
  return !same;
}

const root = () => document.documentElement;
const readVar = (name: string) => getComputedStyle(root()).getPropertyValue(name).trim();

/** SEED duration 토큰(d1~d6) → ms */
export function tokenMs(name: "d1" | "d2" | "d3" | "d4" | "d5" | "d6"): number {
  const v = readVar(`--seed-duration-${name}`);
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return v.endsWith("ms") ? n : n * 1000;
}
/** SEED timing-function 토큰 → CSS easing 문자열 */
export function tokenEase(name: string): string {
  return readVar(`--seed-timing-function-${name}`) || "ease";
}
/** 요소에 연출 속성을 걸었다가 끝나면 뗀다 (같은 속성을 다시 걸면 처음부터) — 기본 CSS 가 끝 상태라 뗀 뒤에도 그림이 같다 */
export function play(el: HTMLElement | null | undefined, attr: string, value: string, ms: number) {
  if (!el || reducedMotion()) return;
  el.removeAttribute(attr);
  void el.offsetWidth;
  el.setAttribute(attr, value);
  const timers = ((el as unknown as { __mt?: Record<string, number> }).__mt ??= {});
  window.clearTimeout(timers[attr]);
  timers[attr] = window.setTimeout(() => el.removeAttribute(attr), ms);
}

/** 필수 칸 흔들림 (#6) */
export function shake(el: HTMLElement | null | undefined) {
  play(el, "data-shake", "true", tokenMs("d5") + tokenMs("d1"));
}

/** 주 · 월 넘기기 (#12) — 바뀐 내용 영역(data-swap-area)을 넘긴 방향 옆에서 들여온다 */
export function swapAreas(scope: ParentNode | null, dir: "next" | "prev") {
  if (!scope) return;
  scope.querySelectorAll<HTMLElement>("[data-swap-area]").forEach((el) => play(el, "data-swap", dir, tokenMs("d4") + tokenMs("d1")));
}

/** 키가 바뀔 때(처음 제외) 영역을 넘긴 방향으로 들여온다. 방향은 새 키 · 옛 키 문자열 비교 */
export function useSwap(key: string | null | undefined, scope: () => ParentNode | null) {
  const prev = useRef(key);
  useLayoutEffect(() => {
    const before = prev.current;
    prev.current = key;
    if (!key || !before || before === key) return;
    swapAreas(scope(), key > before ? "next" : "prev");
  }, [key]);
}

// ── 시작 흐름 단계 이동 (#4) ──
const STEP_ORDER = ["login", "goal-select", "period", "sub-goals", "sub-goals-custom", "checklists", "checklists-custom", "week-days", "week-days-late", "summary", "save-error"];
export const stepDirection = (from: string, to: string): "step-next" | "step-prev" => (STEP_ORDER.indexOf(to) >= STEP_ORDER.indexOf(from) ? "step-next" : "step-prev");

/** 숫자 서식 +1 (#7) — 코드에 기호 문구를 직접 쓰지 않는다 */
export const plusOne = (): string => new Intl.NumberFormat("ko-KR", { signDisplay: "always" }).format(1);

/** 저장 성공 박자 (#14) — 회전 → 체크 그리기(d2 + d4) 뒤 d2 만큼 보이고 다음(시트 닫기 · 화면 이동)으로. 성공 응답에서 다음까지 약 350ms (400ms 이내).
 *  reduced 면 체크는 바로 보이고 유지(d2 ≤ 100ms)만 한다 */
export function useSaveBeat(): [boolean, () => Promise<void>] {
  const [saved, setSaved] = useState(false);
  const beat = useCallback(async () => {
    setSaved(true);
    await new Promise<void>((r) => window.setTimeout(r, reducedMotion() ? tokenMs("d2") : tokenMs("d2") + tokenMs("d4") + tokenMs("d2")));
    setSaved(false);
  }, []);
  return [saved, beat];
}
