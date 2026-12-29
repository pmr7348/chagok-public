import { useEffect, useRef } from "react";

/** 온보딩 보관 · 브라우저 기록 (A-05) — 단계마다 기록 한 칸, 고른 값은 sessionStorage.
 *  history.state 의 obStep = 그 칸의 단계 · obDepth = 온보딩 안에서 쌓은 칸 수 */
const KEY = "chagok.start.draft";
const FIRST = new Set(["login", "login-error"]);

type ObState = { obStep?: string; obDepth?: number; sheet?: boolean } | null;
const state = () => history.state as ObState;

export const readDraft = <T,>(): T | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
export const clearDraft = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
};

export function useStepHistory<S extends string>({ step, setStep, keep, onPop }: { step: S; setStep: (s: S) => void; keep: boolean; onPop: () => void }) {
  const done = useRef(false);
  const pop = useRef(onPop);
  pop.current = onPop;

  useEffect(() => {
    if (!keep) return;
    const back = () => {
      const at = state()?.obStep;
      if (done.current || !at) return;
      pop.current();
      setStep(at as S);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [keep]);

  useEffect(() => {
    if (!keep || done.current || FIRST.has(step)) return;
    const cur = state();
    if (cur?.obStep === step) return;
    const base = { ...(cur ?? {}), app: true, sheet: false, obStep: step };
    // 첫 단계 · 저장 실패(요약과 같은 자리)는 칸을 새로 쌓지 않는다
    if (!cur?.obStep || step === "save-error" || cur.obStep === "save-error") history.replaceState({ ...base, obDepth: cur?.obDepth ?? 0 }, "", "/start");
    else history.pushState({ ...base, obDepth: (cur.obDepth ?? 0) + 1 }, "", "/start");
  }, [step, keep]);

  return {
    /** 이 칸에 남아 있는 단계 (새로고침 · 뒤로 갔다 돌아온 경우) */
    current: (): string | null => state()?.obStep ?? null,
    save: (draft: unknown) => {
      if (done.current) return;
      try {
        sessionStorage.setItem(KEY, JSON.stringify(draft));
      } catch {
        /* 보관 못 해도 온보딩은 진행 */
      }
    },
    /** 화면의 [이전] — 앞 단계 칸이 있으면 한 칸 되감고, 없으면(되살려 연 첫 칸) 단계만 바꾼다 */
    back: (to: S) => {
      pop.current();
      if (keep && (state()?.obDepth ?? 0) > 0) history.back();
      else setStep(to);
    },
    /** 저장 성공 — 보관값을 지우고 쌓은 칸을 걷어 낸 뒤 이동한다 (오늘에서 뒤로 가도 온보딩 단계로 돌아가지 않게) */
    finish: (then: () => void) => {
      done.current = true;
      clearDraft();
      const depth = keep ? (state()?.obDepth ?? 0) : 0;
      if (depth <= 0) {
        then();
        return;
      }
      window.addEventListener("popstate", () => window.setTimeout(then, 0), { once: true });
      history.go(-depth);
    },
  };
}
