import { useFetch } from "../../lib/api.ts";
import { API_LIVE } from "../../lib/env.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { t } from "../../lib/content.ts";
import { navigate, useLocation } from "../../lib/router.tsx";
import { PlainShell, SkeletonRows } from "../../lib/shell.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { BrandMark } from "../../components/custom/BrandMark/index.tsx";
import { StateArt, type HeroAsset } from "../../components/custom/StateArt/index.tsx";

type Kind = "not-found" | "session-expired" | "maintenance";
const CFG: Record<Kind, { key: string; asset: HeroAsset | "glyph:lock"; action: string; go: () => void }> = {
  "not-found": { key: "default", asset: "hero-sun-cloud", action: "go-home", go: () => navigate("/today") },
  // live 는 카카오 로그인으로 바로 잇는다 (QA C-17)
  "session-expired": { key: "session-expired", asset: "glyph:lock", action: "relogin", go: () => (API_LIVE ? location.assign("/api/auth/kakao/start?next=/start") : navigate("/start")) },
  maintenance: { key: "maintenance", asset: "hero-traffic-cone", action: "refresh-page", go: () => location.reload() },
};
const EXPIRED = new Set(["no-session", "session-expired", "bad-token"]);

export default function NoticeScreen() {
  const q = useFetch<{ kind: Kind; endTime: string | null }>("/api/notice");
  const loc = useLocation();
  // 요청 입구(lib/api)가 보낸 이유 — 로그인 만료 · 점검
  const reason = loc.params.get("reason");
  const from = loc.params.get("from");
  if (!q.data && !(reason && (EXPIRED.has(reason) || q.error))) return <PlainShell className="notice"><SkeletonRows label={t("common.brand.name")} panels={[1]} /></PlainShell>;
  const kind: Kind = reason && EXPIRED.has(reason) ? "session-expired" : reason === "maintenance" ? "maintenance" : (q.data?.kind ?? "maintenance");
  const endTime = kind === "maintenance" ? (q.data?.endTime ?? null) : null;
  // 점검 안내의 [새로고침] 은 보던 화면으로 — 아직 점검 중이면 다시 이 안내가 뜬다
  const go = kind === "maintenance" && from?.startsWith("/") && !from.startsWith("//") ? () => location.replace(from) : CFG[kind].go;
  const c = CFG[kind];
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
            {endTime ? <p className="sec-sub">{t("screens.notice.maintenance.notice-end", { time: fmtTime(endTime) ?? endTime })}</p> : null}
            <BrandActionButton size="large" onClick={go} data-testid={`${c.action}-button`}>
              {t(`${base}.${c.action}`)}
            </BrandActionButton>
          </>
        }
      />
    </PlainShell>
  );
}
