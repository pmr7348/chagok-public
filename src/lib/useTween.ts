import { useEffect, useRef, useState } from "react";

const prefersReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 숫자가 현재 값에서 새 값으로 따라 올라간다 (300ms · ease-out cubic · 움직임 줄이기면 바로) */
export function useTween(target: number, ms = 300, startFrom?: number): number {
  const [v, setV] = useState(startFrom ?? target);
  const from = useRef(startFrom ?? target);
  useEffect(() => {
    if (prefersReduced() || from.current === target) {
      from.current = target;
      setV(target);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const cur = start + (target - start) * (1 - Math.pow(1 - p, 3));
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return Math.round(v);
}
