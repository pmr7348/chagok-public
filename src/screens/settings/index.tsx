import { useState } from "react";
import { ActionButton, Dialog } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { API_LIVE } from "../../lib/env.ts";
import { applyWeekStartChange, dayOf, firstAppliedDate, monthOf, weekdayChar } from "../../lib/dates.ts";
import { Link, goBack, navigate } from "../../lib/router.tsx";
import { setLoggedIn } from "../../lib/session.ts";
import { ErrorState, PlainShell, SkeletonRows, SubHeader } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { useToast } from "../../lib/toast.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";

type Me = { name: string; weekStart: "mon" | "sun" };
const b = "screens.settings.default";

export default function SettingsScreen() {
  const q = useFetch<Me>("/api/me");
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [logout, setLogout] = useState(false);
  const me = q.data;

  const choose = (next: "mon" | "sun") => {
    const before = me;
    q.set((p) => ({ ...p, weekStart: next }));
    setSheet(false);
    // 저장이 끝난 뒤에 성공을 알린다 — 실패하면 성공 문구 없이 되돌린다 (wk-14)
    send("PUT", "/api/me/week-start", { weekStart: next })
      .then((res) => {
        // live: 서버가 돌려준 적용 시작일로 같은 규칙을 적용 (mock 은 가짜 서버가 setWeekStartMode 로 이미 바꿨다)
        if (API_LIVE) applyWeekStartChange(res as { weekStart: "mon" | "sun"; appliesFrom: string | null });
        // 다음 주부터 적용 — 새 요일이 처음 주 첫날이 되는 날짜를 알린다
        const first = firstAppliedDate();
        toast.show({ message: t(`${b}.week-start-saved-toast`, { month: monthOf(first), day: dayOf(first), weekday: weekdayChar(first) }), testid: "week-start-saved-toast" });
      })
      .catch(() => {
        if (before) q.set(before);
        toast.saveFailed(() => choose(next));
      });
  };

  if (q.error)
    return (
      <PlainShell className="narrow">
        <SubHeader back={t("screens.settings.default.back")} title={t("screens.settings.default.screen-title")} onBack={() => goBack("/today")} />
        <ErrorState screen="settings" onRetry={q.reload} />
      </PlainShell>
    );
  if (!me)
    return (
      <PlainShell className="narrow">
        <SubHeader back={t("screens.settings.default.back")} title={t("screens.settings.default.screen-title")} onBack={() => goBack("/today")} />
        <SkeletonRows label={t("screens.settings.loading.label")} panels={[1, 4]} className="sk-settings" />
      </PlainShell>
    );

  const current = me.weekStart;
  const other = current === "mon" ? "sun" : "mon";
  const row = (label: string, opts: { value?: string; onClick?: () => void; to?: string; testid: string; critical?: boolean }) => {
    const inner = (
      <>
        <span className={opts.critical ? "st-critical" : ""}>{label}</span>
        <span className="st-end">
          {opts.value ? <span className="st-value">{opts.value}</span> : null}
          <GlyphIcon name="next" size={20} />
        </span>
      </>
    );
    return opts.to ? (
      <Link to={opts.to} className="st-row" data-testid={opts.testid}>{inner}</Link>
    ) : (
      <button type="button" className="st-row" onClick={opts.onClick} data-testid={opts.testid}>{inner}</button>
    );
  };

  return (
    <PlainShell className="narrow">
      <SubHeader back={t(`${b}.back`)} title={t(`${b}.screen-title`)} onBack={() => goBack("/today")} />
      <SurfacePanel className="st-account">
        <GlyphIcon name="account" size={40} badge />
        <span className="st-acc-tx">
          <strong>{me.name}</strong>
          <span>{t(`${b}.account-sub`)}</span>
        </span>
      </SurfacePanel>
      <div className="st-list">
        {row(t(`${b}.week-start-row`), { value: t(`${b}.week-start-value`, { weekday: t(`common.weekday.short.${current}`) }), onClick: () => setSheet(true), testid: "week-start-row" })}
        {row(t(`${b}.terms-row`), { to: "/terms", testid: "terms-row" })}
        {row(t(`${b}.privacy-row`), { to: "/terms?doc=privacy", testid: "privacy-row" })}
        {/* 앱 밖 소개 페이지 — 라우터가 아니라 일반 링크로 전체 이동 (같은 탭) */}
        <>
          <a href="/intro/" className="st-row" data-testid="intro-row" aria-describedby="intro-row-hint">
            <span>{t(`${b}.intro-row`)}</span>
            <span className="st-end">
              <GlyphIcon name="next" size={20} />
            </span>
          </a>
          <span id="intro-row-hint" className="visually-hidden">{t(`${b}.intro-row-hint`)}</span>
        </>
        {row(t(`${b}.logout-row`), { onClick: () => setLogout(true), testid: "logout-row" })}
        {row(t(`${b}.withdraw-row`), { to: "/withdraw", testid: "withdraw-row", critical: true })}
      </div>
      <Sheet open={sheet} onOpenChange={setSheet} testid="week-start-sheet" title={t(`${b}.week-start-sheet.title`)} description={t(`${b}.week-start-sheet.note`)}
        footer={
          <ActionButton variant="neutralWeak" size="large" onClick={() => setSheet(false)} data-testid="week-start-close-button">
            {t("common.action.close")}
          </ActionButton>
        }
      >
        <div className="week-options" role="radiogroup">
          {(["mon", "sun"] as const).map((w) => (
            <button
              key={w}
              type="button"
              role="radio"
              aria-checked={w === current}
              className="week-opt"
              data-testid={w === other ? "week-start-option" : "week-start-current"}
              onClick={() => (w === current ? setSheet(false) : choose(w))}
            >
              {t(`${b}.week-start-sheet.option-${w}`)}
            </button>
          ))}
        </div>
      </Sheet>
      <Dialog.Root open={logout} onOpenChange={setLogout}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="logout-confirm-dialog">
            <Dialog.Header>
              <Dialog.Title>{t(`${b}.logout-confirm-dialog.title`)}</Dialog.Title>
              <Dialog.Description>{t(`${b}.logout-confirm-dialog.description`)}</Dialog.Description>
            </Dialog.Header>
            <Dialog.Footer className="sheet-actions">
              <ActionButton variant="neutralWeak" size="large" onClick={() => setLogout(false)} data-testid="logout-cancel-button">
                {t(`${b}.logout-confirm-dialog.cancel`)}
              </ActionButton>
              <ActionButton
                variant="brandSolid"
                size="large"
                onClick={() =>
                  send("POST", "/api/auth/logout").finally(() => {
                    setLoggedIn(false);
                    navigate("/start", { replace: true });
                  })
                }
                data-testid="logout-confirm-button"
              >
                {t(`${b}.logout-confirm-dialog.confirm`)}
              </ActionButton>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </PlainShell>
  );
}
