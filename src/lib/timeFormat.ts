import { t } from "./content.ts";

/** 내부 값 "HH:MM" → 화면 표기(12시간제 · content.json common.time.format-am / format-pm). 값이 없으면 null */
export function fmtTime(time: string | null | undefined): string | null {
  if (!time) return null;
  const [hs, ms] = time.split(":");
  const h = Number(hs);
  if (!Number.isFinite(h)) return time;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return t(h < 12 ? "common.time.format-am" : "common.time.format-pm", { h: h12, mm: String(ms ?? "00").slice(0, 2).padStart(2, "0") });
}
