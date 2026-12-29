import { useLayoutEffect, useRef, type ReactNode } from "react";
import { artShouldPlay, play, tokenMs } from "../../../lib/motion.ts";
import { GlyphIcon } from "../GlyphIcon/index.tsx";

export type HeroAsset =
  | "hero-sprout" | "hero-stacked-blocks" | "hero-empty-box" | "hero-medal" | "hero-calendar" | "hero-flag"
  | "hero-notebook" | "hero-sun-cloud" | "hero-door" | "hero-traffic-cone" | "hero-plug";

/** 감정 자리의 3D 한 점 — 화면당 한 개 · 움직이지 않는다. head 형은 제목 옆, 그 밖은 가운데 한 열 */
export function StateArt({
  kind,
  asset,
  alt = "",
  title,
  description,
  action,
  className = "",
}: {
  kind: "empty" | "error" | "complete" | "notice" | "hero";
  /** hero-* = 큰 3D 한 점 · glyph:* = 소재 없는 뜻은 2D 원형 배지 64 (design-rules 13.1) */
  asset: HeroAsset | "glyph:review" | "glyph:lock" | "glyph:goal";
  alt?: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  // #15 큰 3D 그림은 상태가 바뀌어 새로 나타날 때 한 번만 떠오른다 — 주소 직접 열기 · ?state= · 재시도로 같은 상태에 머물 때는 정지 그림
  useLayoutEffect(() => {
    if (!artShouldPlay(`${location.pathname}:${kind}:${asset}`)) return;
    play(box.current?.querySelector<HTMLElement>(".state-art-img"), "data-play", "true", tokenMs("d6") + tokenMs("d2") + tokenMs("d3"));
  }, [kind, asset]);
  return (
    <div ref={box} className={`state-art state-art-${kind} ${className}`}>
      {asset.startsWith("glyph:") ? (
        <GlyphIcon name={asset.slice(6) as "review" | "lock" | "goal"} size={64} badge className="state-art-glyph" />
      ) : (
        <img className="state-art-img" src={`/assets/3d/${asset}.png`} alt={alt} width="480" height="480" />
      )}
      {title ? <h2 className="state-art-title">{title}</h2> : null}
      {description ? <p className="state-art-desc">{description}</p> : null}
      {action}
    </div>
  );
}

export function HeroImage({ asset, alt = "", className = "" }: { asset: HeroAsset; alt?: string; className?: string }) {
  return <img className={`hero-img ${className}`} src={`/assets/3d/${asset}.png`} alt={alt} width="480" height="480" />;
}
