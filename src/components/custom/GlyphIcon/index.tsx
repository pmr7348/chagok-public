import today from "../../../assets/icon/today.svg?raw";
import week from "../../../assets/icon/week.svg?raw";
import goal from "../../../assets/icon/goal.svg?raw";
import review from "../../../assets/icon/review.svg?raw";
import account from "../../../assets/icon/account.svg?raw";
import eng from "../../../assets/icon/eng.svg?raw";
import run from "../../../assets/icon/run.svg?raw";
import read from "../../../assets/icon/read.svg?raw";
import stretch from "../../../assets/icon/stretch.svg?raw";
import cert from "../../../assets/icon/cert.svg?raw";
import write from "../../../assets/icon/write.svg?raw";
import morning from "../../../assets/icon/morning.svg?raw";
import ledger from "../../../assets/icon/ledger.svg?raw";
import target from "../../../assets/icon/target.svg?raw";
import health from "../../../assets/icon/health.svg?raw";
import study from "../../../assets/icon/study.svg?raw";
import life from "../../../assets/icon/life.svg?raw";
import clock from "../../../assets/icon/clock.svg?raw";
import warn from "../../../assets/icon/warn.svg?raw";
import prev from "../../../assets/icon/prev.svg?raw";
import next from "../../../assets/icon/next.svg?raw";
import plus from "../../../assets/icon/plus.svg?raw";
import close from "../../../assets/icon/close.svg?raw";
import lock from "../../../assets/icon/lock.svg?raw";
import type { GoalN } from "../../../lib/goalColor.ts";

const ICONS = { today, week, goal, review, account, eng, run, read, stretch, cert, write, morning, ledger, target, health, study, life, clock, warn, prev, next, plus, close, lock };
export type GlyphName = keyof typeof ICONS;
export type GlyphSize = 16 | 20 | 24 | 28 | 32 | 40 | 44 | 64;

/** 직접 그린 2D 이중 톤 글리프 (viewBox 24 · 선 1.75 · 주색 선 currentColor + 옅은 면 --tint) — design-rules 13.3.
 *  badge 면 원형 배지(목표 틴트 -200 + 글리프 선 -800 + 옅은 면 -400, 글리프는 배지의 60%). 40px 이하 3D 는 쓰지 않는다 (19절).
 *  탭 on/off 는 부모 CSS 가 color · --tint 로 정한다(off = 옅은 면 없음). */
export function GlyphIcon({
  name,
  size = 24,
  badge = false,
  goal: goalN,
  className = "",
}: {
  name: GlyphName;
  size?: GlyphSize;
  badge?: boolean;
  goal?: GoalN;
  className?: string;
}) {
  const glyph = <span className="glyph" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
  if (!badge) return <span className={`glyph-wrap sz-${size} ${goalN ? `g-${goalN}` : ""} ${className}`}>{glyph}</span>;
  return <span className={`glyph-badge sz-${size} ${goalN ? `g-${goalN} gu-soft gu-ink gu-tint` : "glyph-badge-plain"} ${className}`}>{glyph}</span>;
}
