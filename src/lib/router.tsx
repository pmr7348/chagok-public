import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { applyScenario } from "../mocks/browser.ts";
import { toastBus } from "./toast.tsx";
import { beginNav, entryOn, reducedMotion, type Intent } from "./motion.ts";
import { preloadScreen } from "./screens.ts";
import { isTabletNow } from "./useIsTablet.ts";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export type Location = { path: string; screen: string; params: URLSearchParams };

const screenOf = (path: string) => path.split("/").filter(Boolean)[0] ?? "";

let cache = { href: "", value: { path: "", screen: "", params: new URLSearchParams() } as Location };
function snapshot(): Location {
  const href = location.pathname + location.search;
  if (cache.href !== href) {
    const path = location.pathname;
    cache = { href, value: { path, screen: screenOf(path), params: new URLSearchParams(location.search) } };
  }
  return cache.value;
}

// 브라우저 뒤로 · 앞으로 — 돌아온 화면의 모의 시나리오를 다시 걸고 알린다 (wk-44)
// ── 화면 이동 연출 (design-rules 25절 #1 #2) ──
const PUSH = new Set(["goal-detail", "settings", "notice", "terms", "past-goals", "withdraw", "week-picker"]);
/** 화면 이동 종류 — tablet 은 하위 화면도 전체 페이지라 #1 과 같은 값 */
function intentFor(from: string, to: string, back: boolean): Intent {
  if (!from || !to || from === to) return "none";
  if (isTabletNow()) return "tab";
  if (back) return PUSH.has(from) ? "back" : "tab";
  return PUSH.has(to) ? "push" : "tab";
}
let shown = screenOf(location.pathname);
let backIntent = false;

/** 화면을 바꾼다 — push · back 은 View Transitions 로 감싼다(없는 브라우저는 새 화면 래퍼의 CSS 한 가지로 대체 · MotionPage) */
function commit(intent: Intent, enable: boolean, update: () => void) {
  const to = screenOf(location.pathname);
  const vt = (intent === "push" || intent === "back") && typeof document.startViewTransition === "function" && !reducedMotion() && (enable || entryOn());
  beginNav(intent, { enable, vt });
  const done = () => {
    update();
    shown = to;
  };
  if (!vt) {
    done();
    return;
  }
  document.documentElement.dataset.nav = intent;
  void preloadScreen(to)
    .catch(() => undefined)
    .then(() => {
      const t = document.startViewTransition(() => {
        flushSync(done);
      });
      void t.finished.catch(() => undefined).finally(() => document.documentElement.removeAttribute("data-nav"));
    });
}

/** 열린 시트마다 브라우저 기록을 한 칸 쌓아 둔다 — 뒤로 가기가 화면이 아니라 시트를 닫게 (wk-58) */
const sheetNav = { stack: [] as { close: () => void; popped: boolean }[], skip: 0 };
export function pushSheetEntry(close: () => void): () => void {
  bindPop();
  const entry = { close, popped: false };
  history.pushState({ ...(history.state as object | null), app: true, sheet: true }, "", location.href);
  sheetNav.stack.push(entry);
  return () => {
    sheetNav.stack = sheetNav.stack.filter((e) => e !== entry);
    // 시트를 버튼 · ESC · 딤으로 닫았으면 쌓아 둔 기록 한 칸을 되감는다 (그 사이 다른 화면으로 옮겼으면 기록 그대로)
    if (!entry.popped && (history.state as { sheet?: boolean } | null)?.sheet) {
      sheetNav.skip += 1;
      history.back();
    }
  };
}

let popBound = false;
/** 한 칸 되감은 뒤 그 자리를 이 주소로 바꿔친다 — 고르기 화면을 기록에 남기지 않고 부른 화면의 주소만 바꾼다 (flows pc-75) */
let pendingReplace: string | null = null;
function bindPop() {
  if (popBound) return;
  popBound = true;
  window.addEventListener("popstate", () => {
    if (pendingReplace) {
      const to = pendingReplace;
      pendingReplace = null;
      backIntent = false;
      navigate(to, { replace: true, intent: intentFor(shown, screenOf(to.split("?")[0]), true) });
      return;
    }
    // 시트가 스스로 되감은 뒤로 가기는 무시 · 시트가 열린 채 뒤로면 맨 위 시트만 닫는다 (wk-58)
    if (sheetNav.skip > 0) {
      sheetNav.skip -= 1;
      return;
    }
    const top = sheetNav.stack[sheetNav.stack.length - 1];
    if (top) {
      backIntent = false;
      top.popped = true;
      top.close();
      return;
    }
    // 앞으로 가기로 닫힌 시트의 기록에 닿으면 표시만 지우고 그 화면을 그대로 보인다
    if ((history.state as { sheet?: boolean } | null)?.sheet) history.replaceState({ app: true }, "", location.href);
    applyScenario(screenOf(location.pathname), new URLSearchParams(location.search).get("state") ?? "default");
    toastBus.hide();
    // 브라우저 뒤로 가기 제스처는 OS 가 이미 움직임을 보여 주므로 재생하지 않는다 — 화면 안 [이전](goBack)만 back (25.1 중복 방지)
    const intent = backIntent ? intentFor(shown, screenOf(location.pathname), true) : "none";
    backIntent = false;
    commit(intent, false, notify);
  });
}

export function useLocation(): Location {
  bindPop();
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    snapshot,
  );
}

/** 앱 안에서 이동했다는 표시 — 화면의 [뒤로] 가 온 곳으로 돌아갈 수 있는지 안다 */
const inApp = () => (history.state as { app?: boolean } | null)?.app === true;

/** 앱 안 이동 — ?state= 를 붙이지 않는다 (정상 흐름은 default 시나리오). to 는 "/today" · "/goal-list?goal=g1" 꼴 */
export function navigate(to: string, opts?: { replace?: boolean; intent?: Intent }) {
  applyScenario(screenOf(to.split("?")[0]), "default");
  toastBus.hide();
  // 시트 기록 위에서 옮기면 그 칸을 목적지로 바꾼다 (뒤로 가면 시트가 아니라 원래 화면으로)
  if (opts?.replace || (history.state as { sheet?: boolean } | null)?.sheet) history.replaceState({ app: true }, "", to);
  else history.pushState({ app: true }, "", to);
  const intent = opts?.intent ?? (opts?.replace ? "none" : intentFor(shown, screenOf(to.split("?")[0]), false));
  commit(intent, !opts?.replace, () => {
    window.scrollTo(0, 0);
    notify();
  });
}

/** 고르기 화면에서 고른 값을 들고 부른 화면으로 — 앱 안에서 왔으면 기록을 한 칸 되감고 그 자리를 to 로 바꿔치기(고르기 화면 · 부른 화면의 옛 주소가 기록에 남지 않음), 주소로 바로 열었으면 그냥 바꿔치기 */
export function replaceBack(to: string) {
  if (inApp()) {
    pendingReplace = to;
    backIntent = true;
    history.back();
    return;
  }
  navigate(to, { replace: true });
}

/** [뒤로] — 앱 안에서 온 길이 있으면 그 화면으로, 없으면(주소로 바로 열었으면) fallback 으로 */
export function goBack(fallback: string) {
  if (inApp()) {
    backIntent = true;
    history.back();
    return;
  }
  navigate(fallback);
}

export function Link({ to, onClick, children, ...rest }: { to: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      {...rest}
      href={to}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
