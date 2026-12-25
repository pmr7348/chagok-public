import { useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content.ts";
import { GlyphIcon } from "../GlyphIcon/index.tsx";

const b = "screens.start.default";
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
/** 쪼갠 칸 4개가 놓이는 요일 — 월 · 수 · 목 · 토 (design-rules 18.2) */
const PLACE = [0, 2, 3, 5];
const CHUNKS = [1, 2, 3, 4];

let introDone = false;
const reduced = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 이 서비스의 방식(큰 목표 → 세부목표 · 체크리스트로 쪼개기 → 이번 주 요일에 놓기)을 실제 예시로 보이는 앱 화면 미니어처.
 *  첫 진입 한 번만 「칸이 요일로 옮겨 간다」 연출(약 2.8초 · FLIP) 뒤 정지 그림이 된다. 움직임 줄이기면 처음부터 최종 모습 (design-rules 10 · 18.2) */
export function SplitToWeekArt() {
  const root = useRef<HTMLDivElement>(null);
  const [play] = useState(() => !introDone);

  useLayoutEffect(() => {
    introDone = true;
    const el = root.current;
    if (!el || !play || reduced()) return;
    // FLIP — 블록의 시작 = 같은 번호 칸(자리)의 중심 · 크기 = min(폭비, 높이비). 지연 · 지속 · 이징은 SEED 토큰 값을 읽어 쓴다 (값을 코드에 적지 않는다)
    const cs = getComputedStyle(document.documentElement);
    const ms = (name: string) => {
      const v = cs.getPropertyValue(name).trim();
      return v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000;
    };
    const dur = ms("--seed-duration-d5") * 2;
    const ease = cs.getPropertyValue("--seed-timing-function-enter-expressive").trim();
    const anims: Animation[] = [];
    CHUNKS.forEach((_, i) => {
      const slot = el.querySelector<HTMLElement>(`.sw-slot[data-i="${i}"]`);
      const cell = el.querySelector<HTMLElement>(`.sw-cell[data-i="${i}"]`);
      const block = cell?.querySelector<HTMLElement>(".sw-block");
      if (!slot || !cell || !block) return;
      const s = slot.getBoundingClientRect();
      const c = cell.getBoundingClientRect();
      const dx = s.left + s.width / 2 - (c.left + c.width / 2);
      const dy = s.top + s.height / 2 - (c.top + c.height / 2);
      const scale = Math.min(s.width / c.width, s.height / c.height);
      const delay = ms("--seed-duration-d6") * 4 + ms("--seed-duration-d2") * 2 + ms("--seed-duration-d2") * 1.75 * i;
      anims.push(block.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay, fill: "both" }));
      anims.push(block.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "none" }], { duration: dur, delay, easing: ease, fill: "both" }));
    });
    return () => anims.forEach((a) => a.cancel());
  }, [play]);

  const badge = <GlyphIcon name="eng" size={16} badge goal={1} />;
  return (
    <div className="sw" data-play={play} ref={root} role="group" aria-label={t(`${b}.art-alt`)}>
      <ol className="sw-list">
        <li className="sw-step">
          <p className="sw-cap"><span className="sw-no">{1}</span><span>{t(`${b}.step-1`)}</span></p>
          <div className="sw-goal" aria-hidden="true">
            <GlyphIcon name="eng" size={24} badge goal={1} />
            <b>{t(`${b}.art-goal`)}</b>
          </div>
        </li>
        <li className="sw-step">
          <p className="sw-cap"><span className="sw-no">{2}</span><span>{t(`${b}.step-2`)}</span></p>
          <div className="sw-chunks" aria-hidden="true">
            {CHUNKS.map((n, i) => (
              <div key={n} className="sw-slot" data-i={i}>
                <span className="sw-slot-txt">
                  <b>{t(`${b}.art-chunk-${n}`)}</b>
                  <small>{t(`${b}.art-chunk-${n}-amount`)}</small>
                </span>
                <span className="sw-placed">
                  <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" /><path d="M4.6 8.3l2.3 2.3 4.5-4.8" /></svg>
                </span>
                <span className="sw-chunk">
                  <b>{t(`${b}.art-chunk-${n}`)}</b>
                  <small>{t(`${b}.art-chunk-${n}-amount`)}</small>
                  {badge}
                </span>
              </div>
            ))}
          </div>
        </li>
        <li className="sw-step">
          <p className="sw-cap"><span className="sw-no">{3}</span><span>{t(`${b}.step-3`)}</span></p>
          <div className="sw-week" aria-hidden="true">
            {DAYS.map((d, di) => {
              const i = PLACE.indexOf(di);
              return (
                <div key={d} className="sw-col">
                  {i === 3 ? (
                    <span className="sw-sprout">
                      <svg viewBox="0 0 24 24"><path className="sw-stem" d="M12 21V11" /><path className="sw-leaf-a" d="M12 14C12 10.5 9.5 8 5.5 8C5.5 12 8 14.5 12 14Z" /><path className="sw-leaf-b" d="M12 11C12 7 14.5 4.5 19 4.5C19 9 16.5 11.5 12 11Z" /></svg>
                    </span>
                  ) : null}
                  <span className="sw-dow">{t(`common.weekday.short.${d}`)}</span>
                  <div className="sw-cell" data-i={i}>
                    {i >= 0 ? (
                      <span className="sw-block">
                        <b>{t(`${b}.art-chunk-${i + 1}`)}</b>
                        {badge}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </li>
      </ol>
    </div>
  );
}
