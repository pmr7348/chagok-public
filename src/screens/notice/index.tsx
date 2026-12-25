import { useFetch } from "../../lib/api.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { t } from "../../lib/content.ts";
import { navigate } from "../../lib/router.tsx";
import { PlainShell, SkeletonRows } from "../../lib/shell.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { BrandMark } from "../../components/custom/BrandMark/index.tsx";
import { StateArt, type HeroAsset } from "../../components/custom/StateArt/index.tsx";

type Kind = "not-found" | "session-expired" | "maintenance";
const CFG: Record<Kind, { key: string; asset: HeroAsset | "glyph:lock"; action: string; go: () => void }> = {
  "not-found": { key: "default", asset: "hero-sun-cloud", action: "go-home", go: () => navigate("/today") },
  "session-expired": { key: "session-expired", asset: "glyph:lock", action: "relogin", go: () => navigate("/start") },
  maintenance: { key: "maintenance", asset: "hero-traffic-cone", action: "refresh-page", go: () => location.reload() },
};

export default function NoticeScreen() {
  const q = useFetch<{ kind: Kind; endTime: string | null }>("/api/notice");
  if (!q.data) return <PlainShell className="notice"><SkeletonRows label={t("common.brand.name")} panels={[1]} /></PlainShell>;
  const c = CFG[q.data.kind];
  const base = `screens.notice.${c.key}`;
  return (
    <PlainShell className="notice">
      <div className="notice-brand">
        <BrandMark size={48} />
        <b>{t("common.brand.name")}</b>
      </div>
      <StateArt
        kind="notice"
        asset={c.asset}
        title={t(`${base}.notice-title`)}
        description={t(`${base}.notice-desc`)}
        action={
          <>
            {q.data.endTime ? <p className="sec-sub">{t("screens.notice.maintenance.notice-end", { time: fmtTime(q.data.endTime) ?? q.data.endTime })}</p> : null}
            <BrandActionButton size="large" onClick={c.go} data-testid={`${c.action}-button`}>
              {t(`${base}.${c.action}`)}
            </BrandActionButton>
          </>
        }
      />
    </PlainShell>
  );
}
