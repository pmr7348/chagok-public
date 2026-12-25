import { DayStack, type Cell } from "../WeekStrip/index.tsx";

export type BarDay = { label: string; done: number; total: number; cells: Cell[]; aria: string };

/** 돌아보기 요일별 칸 — 요일마다 그날 항목 수만큼 칸을 아래에서 위로 쌓는다 (완료 → 배치 → 놓침 · 영역 높이는 칸 5개 분 고정 · 넘으면 +n).
 *  칸 위에 완료/예정 n/m, 아래에 요일. 칸은 달성률 단계가 아니라 할 일 한 번이다 (요일 띠와 같은 뜻, design-rules 7절) */
export function WeekBars({ days, empty = false, play = false }: { days: BarDay[]; empty?: boolean; /** 화면이 열릴 때 월 → 일 차례로 차오른다 (#13) */ play?: boolean }) {
  return (
    <div className="week-bars" data-empty={empty} data-play={play ? "true" : undefined}>
      {days.map((d, i) => (
        <div key={i} className="wb-col" role="img" aria-label={d.aria}>
          <b className="num wb-val">
            {d.done}
            <i className="slash" />
            {d.total}
          </b>
          <DayStack cells={d.cells} size="m" style={play ? { animationDelay: `calc(var(--seed-duration-d4) + var(--seed-duration-d1) * ${i})` } : undefined} />
          <small className="wb-lbl">{d.label}</small>
        </div>
      ))}
    </div>
  );
}
