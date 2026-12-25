import { useSyncExternalStore } from "react";

const BREAKPOINT = 640;
const QUERY = `(min-width: ${BREAKPOINT}px)`;
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** 창 너비 640 이상 = tablet (한 화면이 너비에 따라 배치를 바꾼다) */
export function useIsTablet(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}

/** 지금 tablet 너비인가 (훅 밖에서) */
export const isTabletNow = (): boolean => window.matchMedia(QUERY).matches;
