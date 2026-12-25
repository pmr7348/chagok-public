import { checkIcon } from "../../lib/checkIcon.tsx";
import { useEffect, useState } from "react";
import { focusSelectorSoon } from "../../lib/focus.ts";
import { ActionButton, Checkbox } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { navigate } from "../../lib/router.tsx";
import { setLoggedIn } from "../../lib/session.ts";
import { ErrorState, PlainShell, SkeletonRows, SubHeader } from "../../lib/shell.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";

type Step = "default" | "confirm" | "submitting" | "withdraw-error" | "done";
type Summary = { goals: number; past: number; subs: number; checklists: number; placements: number; records: number; step: Step };
const b = "screens.withdraw";

export default function WithdrawScreen() {
  const q = useFetch<Summary>("/api/withdraw/summary");
  const [step, setStep] = useState<Step>("default");
  const [ok, setOk] = useState(false);
  const d = q.data;
  useEffect(() => {
    if (d) {
      setStep(d.step);
      // 확인 체크를 이미 한 뒤의 단계(처리 중 · 실패)는 체크가 켜진 채로 시작한다
      setOk(d.step === "submitting" || d.step === "withdraw-error");
    }
  }, [d]);

  // 3단계(탈퇴 완료)에 닿으면 제목으로 초점 — 누르던 버튼이 사라져 body 로 떨어지지 않게 (wk-60)
  useEffect(() => {
    if (step === "done") focusSelectorSoon("main .state-art-title");
  }, [step]);

  const submit = () => {
    setStep("submitting");
    send("POST", "/api/withdraw")
      .then(() => {
        setLoggedIn(false);
        setStep("done");
      })
      .catch(() => setStep("withdraw-error"));
  };

  if (q.error)
    return (
      <PlainShell className="narrow">
        <SubHeader back={t(`${b}.default.back`)} title={t(`${b}.default.screen-title`)} to="/settings" />
        <ErrorState screen="withdraw" onRetry={q.reload} />
      </PlainShell>
    );
  if (!d)
    return (
      <PlainShell className="narrow">
        <SubHeader back={t(`${b}.default.back`)} title={t(`${b}.default.screen-title`)} to="/settings" />
        <SkeletonRows label={t(`${b}.loading.label`)} panels={[4]} className="sk-settings" />
      </PlainShell>
    );

  if (step === "done")
    return (
      <PlainShell className="narrow">
        <p className="wd-step">{t(`${b}.done.step`)}</p>
        <StateArt
          kind="complete"
          asset="hero-door"
          alt={t(`${b}.done.complete-art-alt`)}
          title={t(`${b}.done.done-title`)}
          description={t(`${b}.done.done-desc`)}
          action={
            <BrandActionButton size="large" onClick={() => { setLoggedIn(false); navigate("/start", { replace: true }); }} data-testid="go-start-button">
              {t(`${b}.done.go-start`)}
            </BrandActionButton>
          }
        />
      </PlainShell>
    );

  if (step === "default")
    return (
      <PlainShell className="narrow">
        <SubHeader back={t(`${b}.default.back`)} title={t(`${b}.default.screen-title`)} to="/settings" />
        <p className="wd-step">{t(`${b}.default.step`)}</p>
        <p className="wd-warning"><GlyphIcon name="warn" size={24} />{t(`${b}.default.withdraw-warning`)}</p>
        <SurfacePanel className="wd-summary">
          <h2 className="sec-title">{t(`${b}.default.summary-title`)}</h2>
          <ul className="wd-list">
            <li>{t(`${b}.default.summary-goals`, { n: d.goals })}</li>
            <li>{t(`${b}.default.summary-past-goals`, { n: d.past })}</li>
            <li>{t(`${b}.default.summary-sub-goals`, { n: d.subs })}</li>
            <li>{t(`${b}.default.summary-checklists`, { n: d.checklists })}</li>
            <li>{t(`${b}.default.summary-placements`, { n: d.placements })}</li>
            <li>{t(`${b}.default.summary-records`, { n: d.records })}</li>
            <li>{t(`${b}.default.summary-account`)}</li>
          </ul>
        </SurfacePanel>
        <ActionButton variant="criticalSolid" size="large" className="wd-cta" onClick={() => setStep("confirm")} data-testid="continue-withdraw-button">
          {t(`${b}.default.continue-withdraw-button`)}
        </ActionButton>
      </PlainShell>
    );

  const kk = step === "confirm" ? "confirm" : step === "submitting" ? "submitting" : "withdraw-error";
  const busy = step === "submitting";
  return (
    <PlainShell className="narrow">
      <SubHeader back={t(`${b}.${kk}.back`)} title={t(`${b}.confirm.screen-title`)} onBack={() => !busy && setStep("default")} />
      <p className="wd-step">{t(`${b}.${kk === "withdraw-error" ? "confirm" : kk}.step`)}</p>
      {step === "withdraw-error" ? (
        <p className="wd-error" role="alert" data-testid="withdraw-error-banner"><GlyphIcon name="warn" size={24} />{t(`${b}.withdraw-error.withdraw-error-banner`)}</p>
      ) : null}
      <SurfacePanel className="wd-summary" data-busy={busy}>
        <p className="wd-confirm-sum">{t(`${b}.confirm.confirm-summary`, { goals: d.goals, past: d.past })}</p>
        <Checkbox.Root className="tap-row" checked={ok} onCheckedChange={(v) => !busy && setOk(v)}>
          <Checkbox.HiddenInput data-testid="confirm-check" />
          <Checkbox.Control><Checkbox.Indicator checked={checkIcon} /></Checkbox.Control>
          <Checkbox.Label>{t(`${b}.confirm.confirm-check`)}</Checkbox.Label>
        </Checkbox.Root>
      </SurfacePanel>
      {busy ? <p className="sec-sub wd-busy" role="status">{t(`${b}.submitting.submitting-text`)}</p> : null}
      {!ok && !busy ? (
        <p className="reason" data-testid="disabled-reason">{t(step === "withdraw-error" ? `${b}.withdraw-error.retry-reason` : `${b}.confirm.confirm-reason`)}</p>
      ) : null}
      <ActionButton
        variant="criticalSolid"
        size="large"
        className="wd-cta"
        loading={busy}
        disabled={!ok && !busy}
        aria-busy={busy}
        onClick={busy ? undefined : submit}
        data-testid={step === "withdraw-error" ? "retry-withdraw-button" : "confirm-withdraw-button"}
      >
        {t(step === "withdraw-error" ? `${b}.withdraw-error.retry-withdraw-button` : `${b}.confirm.confirm-withdraw-button`)}
      </ActionButton>
    </PlainShell>
  );
}
