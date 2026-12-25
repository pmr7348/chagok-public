import { use, type ComponentType, createElement } from "react";

type Loader = () => Promise<{ default: ComponentType }>;
type Entry = { load: () => Promise<void>; Screen: ComponentType };

/** 화면 불러오기 — 미리 불러 두면(preload) 이동할 때 그리는 틀이 멈추지 않아 View Transitions 가 완성된 새 화면을 담는다 */
function screen(loader: Loader): Entry {
  let mod: ComponentType | null = null;
  let promise: Promise<void> | null = null;
  const load = () => {
    promise ??= loader().then((m) => {
      mod = m.default;

    });
    return promise;
  };
  const Screen: ComponentType = () => {
    use(load());
    return createElement(mod!);
  };
  return { load, Screen };
}

export const screens = {
  start: screen(() => import("../screens/start/index.tsx")),
  today: screen(() => import("../screens/today/index.tsx")),
  "week-plan": screen(() => import("../screens/week-plan/index.tsx")),
  "goal-list": screen(() => import("../screens/goal-list/index.tsx")),
  "goal-detail": screen(() => import("../screens/goal-detail/index.tsx")),
  "month-view": screen(() => import("../screens/month-view/index.tsx")),
  review: screen(() => import("../screens/review/index.tsx")),
  "week-picker": screen(() => import("../screens/week-picker/index.tsx")),
  "past-goals": screen(() => import("../screens/past-goals/index.tsx")),
  settings: screen(() => import("../screens/settings/index.tsx")),
  withdraw: screen(() => import("../screens/withdraw/index.tsx")),
  terms: screen(() => import("../screens/terms/index.tsx")),
  notice: screen(() => import("../screens/notice/index.tsx")),
} as const;

export type ScreenId = keyof typeof screens;
export const isScreen = (s: string): s is ScreenId => s in screens;
export const preloadScreen = (s: string): Promise<void> => (isScreen(s) ? screens[s].load() : Promise.resolve());
