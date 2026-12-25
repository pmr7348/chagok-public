import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "../../../lib/motion.ts";
import s1 from "../../../assets/motion/motion-sprout-stage1.svg?raw";
import s2 from "../../../assets/motion/motion-sprout-stage2.svg?raw";
import s3 from "../../../assets/motion/motion-sprout-stage3.svg?raw";

const SRC = { 1: s1, 2: s2, 3: s3 } as const;
export type SproutStage = 1 | 2 | 3;
const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const BUD = (s1.match(/<g class="sp-bud">.*?<\/g>/g) ?? []).join("");

/** 브랜드 새싹이 자라는 보상 그림 (#8 #11 #13) — 기본 CSS 가 최종 단계 정지 그림, play 일 때만 자란다.
 *  mode: reward = 줄기 → 떡잎 → 잎(#8 · #13) · quick = 줄기 + 잎 375ms(#11). 단계가 바뀌면 옛 그림이 200ms 교차 페이드 (#13 주 넘기기) */
export function SproutGrowth({
  stage,
  play = false,
  size = "x8",
  mode = "reward",
  className = "",
  hidden = false,
  delayMs = 0,
}: {
  stage: SproutStage;
  play?: boolean;
  size?: "x8" | "x12";
  mode?: "reward" | "quick";
  className?: string;
  /** 투명하게 접어 둔다 (오늘 할 일이 다시 남으면 200ms 로 사라짐 · 자리는 그대로) */
  hidden?: boolean;
  /** play 가 켜진 뒤 자라기 시작하기까지 기다리는 시간(ms · SEED duration 토큰의 배수로 넘긴다). 기다리는 동안은 투명 */
  delayMs?: number;
}) {
  const [ghost, setGhost] = useState<SproutStage | null>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!play) {
      setStarted(false);
      return;
    }
    if (delayMs <= 0) {
      setStarted(true);
      return;
    }
    const id = window.setTimeout(() => setStarted(true), delayMs);
    return () => window.clearTimeout(id);
  }, [play, delayMs]);
  const pending = play && delayMs > 0 && !started && !reducedMotion();
  const prev = useRef(stage);
  useEffect(() => {
    if (prev.current !== stage) {
      if (!play) setGhost(prev.current);
      prev.current = stage;
    }
  }, [stage, play]);
  const withBud = play && mode === "reward" && stage > 1;
  // 떡잎 두 장(.sp-bud)은 1단계의 최종 그림 · 2 · 3단계는 자라는 도중에만 나타났다 투명해진다(.sp-bud-g)
  const html =
    stage === 1
      ? inner(SRC[1])
      : withBud
        ? inner(SRC[stage]).replace('<path class="sp-stem"', `<g class="sp-bud-g">${BUD}</g><path class="sp-stem"`)
        : inner(SRC[stage]);
  return (
    <span
      className={`sprout sprout-${size} ${className}`}
      data-stage={stage}
      data-mode={mode}
      data-play={play && !pending ? "true" : undefined}
      data-pending={pending ? "true" : undefined}
      data-hidden={hidden ? "true" : undefined}
      data-swap-fade={ghost ? "true" : undefined}
      aria-hidden="true"
    >
      {ghost ? (
        <svg className="sprout-ghost" viewBox="0 0 32 32" fill="none" key={`g${ghost}`} onAnimationEnd={() => setGhost(null)} dangerouslySetInnerHTML={{ __html: inner(SRC[ghost]) }} />
      ) : null}
      <svg className="sprout-main" viewBox="0 0 32 32" fill="none" dangerouslySetInnerHTML={{ __html: html }} />
    </span>
  );
}

/** 달성률 → 새싹 단계 (#13 · 7-1 정의의 %): 예정 0(null) · 0% 는 새싹 없음 */
export function sproutStageFor(rate: number | null): SproutStage | null {
  if (rate === null || rate <= 0) return null;
  return rate >= 80 ? 3 : rate >= 40 ? 2 : 1;
}
