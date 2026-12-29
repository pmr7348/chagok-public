import { useEffect, useState } from "react";
import { useTween } from "../../../lib/useTween.ts";
import { t } from "../../../lib/content.ts";
import { plusOne, reducedMotion, tokenMs } from "../../../lib/motion.ts";
import { SproutGrowth, type SproutStage } from "../SproutGrowth/index.tsx";
import type { GoalN } from "../../../lib/goalColor.ts";

type Goal = GoalN;

/** 달성률 한 가족 — 링 + 큰 숫자. 링은 달성률에만 쓴다 (칸 쌓기는 WeekStrip) */
export function AchievementMeter({
  size,
  value,
  goal,
  label,
  detail,
  name,
  sub,
  showNumberInRing = true,
  className = "",
  ariaLabel,
  caption,
  pctLabel,
  hidePct = false,
  plusKey = 0,
  reveal = false,
  sprout,
}: {
  size: "large" | "compact";
  /** 달성률 % — null 이면 예정이 없어 % 를 만들지 않는다 (common.rate-none.value) */
  value: number | null;
  goal?: Goal;
  /** large: 숫자 옆 라벨 (예: 오늘 달성률) */
  label?: string;
  /** large: 라벨 아래 한 줄 · compact: 이름 아래 보조 */
  detail?: string;
  /** compact: 목표 이름 */
  name?: string;
  sub?: string;
  /** compact 링 가운데 숫자를 보일지 (tablet) */
  showNumberInRing?: boolean;
  className?: string;
  /** 링 낭독 이름 (무엇의 달성률인지) */
  ariaLabel?: string;
  /** 링 아래 작은 설명 (예: 달성률) */
  caption?: string;
  /** compact 오른쪽 글자를 이 문구로 바꾼다 (예: 달성률 62%) */
  pctLabel?: string;
  /** compact 오른쪽 퍼센트 글자를 숨긴다 (링 안 숫자 + caption 으로 대신) */
  hidePct?: boolean;
  /** large: 값이 바뀔 때마다 하나씩 늘리면 「완료 n / 예정 n」 줄 오른쪽에 +1 이 떠올랐다 사라진다 (#7 · 장식 · 최대 3개) */
  plusKey?: number;
  /** large: 화면이 열릴 때 숫자 · 링이 0 에서 올라온다 (#13) */
  reveal?: boolean;
  /** large: 링 카드의 새싹 단계 (#13) — 없으면 그리지 않는다 */
  sprout?: { stage: SproutStage; play: boolean } | null;
}) {
  const stroke = size === "large" ? 4.5 : 6;
  const r = 18 - stroke / 2;
  const none = value === null;
  const [reveal0, setReveal0] = useState(reveal && !reducedMotion());
  useEffect(() => {
    if (!reveal0) return;
    const id = window.setTimeout(() => setReveal0(false), tokenMs("d6") * 2 + tokenMs("d3"));
    return () => window.clearTimeout(id);
  }, [reveal0]);
  const shown = useTween(value ?? 0, reveal0 ? tokenMs("d6") * 2 : 300, reveal && !reducedMotion() ? 0 : undefined);
  const [bursts, setBursts] = useState<number[]>([]);
  useEffect(() => {
    if (plusKey <= 0 || reducedMotion()) return;
    setBursts((b) => [...b, plusKey].slice(-3));
  }, [plusKey]);
  const pct = t("common.format.percent", { n: "" });
  return (
    <div className={`meter meter-${size} ${goal ? `g-${goal}` : ""} ${className}`} data-reveal={reveal0 ? "true" : undefined}>
      <span className="ring-col">
      <span className="ring" role="img" aria-label={ariaLabel ?? (none ? t("common.rate-none.value") : t("common.format.percent", { n: value }))}>
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle className="trk" cx="18" cy="18" r={r} fill="none" strokeWidth={stroke} />
          {value !== null && value > 0 ? <circle className="rng" cx="18" cy="18" r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - value} /> : null}
        </svg>
        {size === "large" || showNumberInRing ? (
          <span className={`lab ${!none && value !== null && value >= 100 ? "lab-wide" : ""}`}>
            {none ? <b className="none">{t("common.rate-none.value")}</b> : <b className="num">{shown}</b>}
            {size === "large" && !none ? <i>{pct}</i> : null}
          </span>
        ) : null}
      </span>
      {caption ? <small className="ring-cap" data-none={none || undefined}>{caption}</small> : null}
      </span>
      {size === "large" ? (
        <span className="meter-tx">
          {label ? <strong>{label}</strong> : null}
          {detail ? (
            <span className="meter-detail-line">
              {detail}
              {bursts.map((k) => (
                <span key={k} className="plus-one num" aria-hidden="true" onAnimationEnd={(e) => e.animationName === "plus-move" && setBursts((b) => b.filter((x) => x !== k))}>
                  {plusOne()}
                </span>
              ))}
            </span>
          ) : null}
        </span>
      ) : (
        <>
          <span className="meter-tx">
            {name ? <strong>{name}</strong> : null}
            {sub ? <span>{sub}</span> : null}
          </span>
          {hidePct ? null : <b className={`meter-pct ${none ? "" : "num"}`}>{pctLabel ?? (none ? t("common.rate-none.value") : t("common.format.percent", { n: shown }))}</b>}
        </>
      )}
      {size === "large" && sprout ? (
        <span className="meter-sprout" aria-hidden="true">
          <SproutGrowth stage={sprout.stage} play={sprout.play} size="x12" delayMs={tokenMs("d5") * 2} />
        </span>
      ) : null}
      {detail && size === "compact" ? <span className="visually-hidden">{detail}</span> : null}
    </div>
  );
}
