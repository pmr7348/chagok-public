import { reducedMotion, tokenEase, tokenMs } from "../../../lib/motion.ts";

/** 미루기 FLIP (#10 · 25.2-a) — 항목의 칸 하나(사본 · position: fixed · pointer-events: none)가 줄에서 고른 요일의 칸 쌓기 자리로 날아가 앉는다.
 *  안정 대기 없음: 지연 d2 뒤 곧바로 출발하고, 비행 중 매 프레임 도착 칸의 자리를 다시 재서 enter-expressive 진행률로 보간한다(transform 만).
 *  500ms 가 끝나도 도착점이 움직이면 따라가다 안정되면 앉고, 전체 상한 900ms 를 넘으면 그 프레임의 도착점에 바로 앉는다.
 *  도착 칸은 사본이 앉는 프레임에만 나타난다(사본이 생긴 뒤부터 visibility: hidden · 자리 유지).
 *  도착 칸이 없거나 화면 밖 · 탭 바에 가려져 있으면 오른쪽으로만 빠지며 투명. reduced 면 사본 없이 즉시 결과 */
const STABLE_FRAMES = 4;
const CAP_MS = 900;
const WAIT_TARGET_MS = 400;

/** CSS cubic-bezier(x1, y1, x2, y2) 문자열 → 진행률 함수 (토큰 곡선을 그대로 읽는다) */
function bezier(css: string): (u: number) => number {
  const m = css.match(/cubic-bezier\(([^)]+)\)/);
  if (!m) return (u) => u;
  const [x1, y1, x2, y2] = m[1].split(",").map((s) => parseFloat(s));
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const X = (s: number) => ((ax * s + bx) * s + cx) * s;
  const Y = (s: number) => ((ay * s + by) * s + cy) * s;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let lo = 0, hi = 1, s = u;
    for (let i = 0; i < 24; i++) {
      const x = X(s);
      if (x < u) lo = s; else hi = s;
      s = (lo + hi) / 2;
    }
    return Y(s);
  };
}

export function flyCell({ from, resolve, template, onLand }: { from: DOMRect; resolve: (() => HTMLElement | null) | null; template: HTMLElement | null; onLand?: () => void }) {
  if (reducedMotion() || !template) {
    onLand?.();
    return;
  }
  const size = template.getBoundingClientRect();
  const clone = template.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.querySelectorAll("[data-testid]").forEach((n) => n.removeAttribute("data-testid"));
  clone.setAttribute("aria-hidden", "true");
  clone.classList.add("flip-fly");
  clone.style.opacity = "1";
  clone.style.visibility = "visible";
  clone.style.width = `${size.width}px`;
  clone.style.height = `${size.height}px`;
  clone.style.transformOrigin = "0 0";
  const startL = from.left + from.width / 2 - size.width / 2;
  const startT = from.top + from.height / 2 - size.height / 2;
  clone.style.left = `${startL}px`;
  clone.style.top = `${startT}px`;
  document.body.appendChild(clone);

  const t0 = performance.now();
  const delay = tokenMs("d2");
  const dur = tokenMs("d5") * 2;
  const ease = bezier(tokenEase("enter-expressive"));
  let hidden: HTMLElement | null = null;
  let observer: MutationObserver | null = null;

  /** 도착 칸을 찾아 숨긴다 — 칸이 다시 그려져 새 요소가 되어도 바로 숨긴다 */
  const find = (): HTMLElement | null => {
    const el = resolve ? resolve() : null;
    const live = el && el.isConnected ? el : null;
    if (live && live !== hidden) {
      if (hidden) hidden.style.visibility = "";
      live.style.visibility = "hidden";
      hidden = live;
    }
    return live;
  };
  const finish = () => {
    observer?.disconnect();
    observer?.disconnect();
    clone.remove();
    if (hidden) hidden.style.visibility = "";
    onLand?.();
  };

  if (!resolve) {
    // 도착할 열이 없다(다음 주로) — 기다릴 것 없이 오른쪽으로 빠진다
    awayFly(clone, finish);
    return;
  }

  observer = new MutationObserver(() => find());
  observer.observe(document.body, { childList: true, subtree: true });

  let started = false;
  let startAt = 0;
  let prev = "";
  let still = 0;
  const tabbar = () => document.querySelector(".app-tabbar")?.getBoundingClientRect();
  const frame = (now: number) => {
    const el = find();
    const elapsed = now - t0;
    if (!el) {
      // 칸이 아직 없다 — 출발 전이면 조금 더 기다리고, 끝내 없으면 오른쪽으로 빠진다
      if (elapsed >= delay + WAIT_TARGET_MS) return awayFly(clone, finish);
      return void requestAnimationFrame(frame);
    }
    const r = el.getBoundingClientRect();
    if (!started) {
      if (elapsed < delay) return void requestAnimationFrame(frame);
      started = true;
      startAt = now;
    }
    const key = `${Math.round(r.left * 2)},${Math.round(r.top * 2)},${Math.round(r.width * 2)},${Math.round(r.height * 2)}`;
    still = key === prev ? still + 1 : 0;
    prev = key;
    const u = Math.min(1, (now - startAt) / dur);
    const p = ease(u);
    const l = startL + (r.left - startL) * p;
    const tp = startT + (r.top - startT) * p;
    const sx = 1 + (r.width / size.width - 1) * p;
    const sy = 1 + (r.height / size.height - 1) * p;
    clone.style.transform = `translate(${l - startL}px, ${tp - startT}px) scale(${sx}, ${sy})`;
    // 착지: 보간이 끝났고 도착점이 안정됐거나, 전체 상한을 넘었을 때 — 사본 제거 + 도착 칸 표시를 같은 프레임에
    if ((u >= 1 && still >= STABLE_FRAMES) || elapsed >= CAP_MS) {
      // 도착점이 자리 잡은 뒤에도 화면 밖 · 탭 바에 가려져 있으면 앉지 않고 그 자리에서 오른쪽으로 빠진다
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const tab = tabbar();
      const off = cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight || (!!tab && cy >= tab.top && cy <= tab.bottom && cx >= tab.left && cx <= tab.right);
      if (!off) return finish();
      observer?.disconnect();
      if (hidden) hidden.style.visibility = "";
      hidden = null;
      return awayFly(clone, finish, clone.style.transform);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** 도착 칸이 없을 때 — 오른쪽으로만 빠지며 투명 (exit-expressive) */
function awayFly(clone: HTMLElement, done: () => void, at = "") {
  const anim = clone.animate([{ transform: at || "translate(0, 0)", opacity: 1 }, { transform: `translateX(calc(var(--seed-dimension-x1) * 24)) ${at}`, opacity: 0 }], {
    duration: tokenMs("d5"),
    easing: tokenEase("exit-expressive"),
    fill: "both",
  });
  anim.finished.then(done, done);
}
