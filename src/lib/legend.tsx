import { t } from "./content.ts";

/** 칸 범례 — 채움 = 완료 · 테두리 = 배치함 · 점선 = 놓침 · 색 = 목표. 견본은 목표 색이 아닌 중립 색.
 *  small(월간): 작은 칸의 놓침은 실선 + 빗금 · more 가 있으면 「+n = …」 항목을 더한다 */
export function GridLegend({ small = false, more }: { small?: boolean; more?: string }) {
  return (
    <ul className="mv-legend grid-legend" data-testid="grid-legend">
      <li><b className="lg-cell" data-k="done" />{t("common.legend.done")}</li>
      <li><b className="lg-cell" data-k="planned" />{t("common.legend.planned")}</li>
      <li><b className="lg-cell" data-k="missed" data-small={small || undefined} />{t("common.legend.missed")}</li>
      <li><b className="lg-color" />{t("common.legend.color")}</li>
      {more ? <li>{more}</li> : null}
    </ul>
  );
}
