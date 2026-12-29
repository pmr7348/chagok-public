import { checkIcon } from "../../lib/checkIcon.tsx";
import { useEffect, useRef, useState } from "react";
import { focusSelectorSoon, focusWithRing } from "../../lib/focus.ts";
import { ActionButton, Checkbox } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { navigate, pushSheetEntry } from "../../lib/router.tsx";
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

  // 2단계는 브라우저 기록 한 칸 — 휴대폰 뒤로와 화면의 [이전]이 같은 곳(1단계)으로 간다 (QA C-26). 처리 중에는 그대로 머문다
  const inner = step === "confirm" || step === "submitting" || step === "withdraw-error";
  const stepRef = useRef(step);
  stepRef.current = step;
  const [entry, setEntry] = useState(0);
  useEffect(() => {
    if (!inner) return;
    return pushSheetEntry(() => (stepRef.current === "submitting" ? setEntry((n) => n + 1) : setStep("default")));
  }, [inner, entry]);
  // 단계가 바뀌면 제목으로 초점 (처음 불러올 때는 제외)
  const wasInner = useRef<boolean | null>(null);
  useEffect(() => {
    if (!d || step === "done") return;
    const title = document.querySelector<HTMLElement>("main .sub-title");
    if (wasInner.current !== null && wasInner.current !== inner && title) focusWithRing(title);
    wasInner.current = inner;
  }, [inner]);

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
      {/* 이유 줄 자리는 늘 비워 둔다 — 버튼이 손가락 밑에서 움직이지 않게 (C-11) */}
      <p className="reason reason-slot" data-testid={!ok && !busy ? "disabled-reason" : undefined} role={busy ? "status" : undefined}>
        {busy ? t(`${b}.submitting.submitting-text`) : !ok ? t(step === "withdraw-error" ? `${b}.withdraw-error.retry-reason` : `${b}.confirm.confirm-reason`) : null}
      </p>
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
