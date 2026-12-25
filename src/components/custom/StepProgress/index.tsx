import { t } from "../../../lib/content.ts";

const ZONES = ["pick", "split", "place"] as const;

/** 온보딩 6단계 진행 표시 — 칸 6개를 3구간(고르기 1~2 · 쪼개기 3~4 · 놓기 5~6)으로 묶고, 지금 구간 이름만 강조한다.
 *  오른쪽 끝에 보조 숫자 n/6. 보조 기기에는 「쪼개기 · 3/6단계」 한 문장 (design-rules 18.6) */
export function StepProgress({ step, label }: { step: number; /** 보조 숫자 n/6 (content.json 각 상태의 progress) */ label: string }) {
  const zone = Math.min(2, Math.max(0, Math.ceil(step / 2) - 1));
  return (
    <div className="step-progress" role="group" aria-label={t("common.start-stage.group-aria")}>
      <span className="visually-hidden">{t("common.start-stage.aria", { stage: t(`common.start-stage.${ZONES[zone]}`), n: step })}</span>
      <span className="sp-zones" aria-hidden="true">
        {ZONES.map((z, zi) => (
          <span key={z} className="sp-zone" data-now={zi === zone}>
            <span className="sp-name">
              {t(`common.start-stage.${z}`)}
              {zi === zone ? <span className="sp-num num">{label}</span> : null}
            </span>
            <span className="sp-cells">
              {[0, 1].map((k) => (
                <i key={k} data-on={zi * 2 + k < step} />
              ))}
            </span>
          </span>
        ))}
      </span>
    </div>
  );
}
