import { rateText } from "../../lib/rate.ts";
import { useEffect, useRef, useState } from "react";
import { ApiError, getJson, prime, send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { TODAY, addDays, dateShort, monthOf, yearOf } from "../../lib/dates.ts";
import { FormSheet, NAME_MAX, nameLength, PeriodField, TextInput, type Period } from "../../lib/forms.tsx";
import { MoreMenu } from "../../lib/menu.tsx";
import { navigate, useLocation } from "../../lib/router.tsx";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { closeThen } from "../../lib/sheet.tsx";
import { useToast } from "../../lib/toast.tsx";
import { reducedMotion, useSaveBeat } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GoalCard, type GoalInfo } from "../../components/custom/GoalCard/index.tsx";
import { DeleteSheet, GoneGoal, ProgressToggle, deleteOnce, useToggleIn } from "../_shared/goals.tsx";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";

type Past = GoalInfo & { start: string; end: string };
type PastList = { items: Past[]; selected: string | null };
type PastDetail = {
  goal: Past;
  subGoals: { id: string; name: string; checklists: { id: string; name: string; total: number; done: number }[] }[];
  counts: { sub: number; check: number; log: number };
};

const b = "screens.past-goals";
const endedLabel = (end: string) => t(`${b}.default.past-goal-ended`, { year: yearOf(end), month: monthOf(end) });

function PastDetailPane({ id, onGone }: { id: string; onGone: (id: string) => void }) {
  const q = useFetch<PastDetail>(`/api/past-goals/${id}`);
  const toast = useToast();
  const tabletNow = useIsTablet();
  const [restart, setRestart] = useState(false);
  const [name, setName] = useState("");
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  const [err, setErr] = useState<unknown>(null);
  const [del, setDel] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const d = q.data;

  useEffect(() => {
    if (d) {
      setName(d.goal.name);
      const days = Math.round((Date.parse(d.goal.end) - Date.parse(d.goal.start)) / 86_400_000);
      setPeriod({ start: TODAY, end: addDays(TODAY, days) });
    }
  }, [d]);

  const [saving, setSaving] = useState(false);
  const [saved, beat] = useSaveBeat();
  // 저장이 끝난 뒤에만 성공을 알린다 (wk-14) — 실패하면 시트는 열린 채 오류 한 줄 + 입력값이 남는다
  const doRestart = () => {
    setErr(null);
    setSaving(true);
    send("POST", `/api/past-goals/${id}/restart`, { name, ...period })
      .then(async (res) => {
        const newId = (res as { id?: string } | null)?.id;
        await beat();
        // 시트를 먼저 닫아 문서 높이가 늘지 않게 한 뒤(rv-135), 이동할 화면이 뼈대 없이 바로 그려지도록 목록(태블릿은 새 목표 상세까지)을 받아 둔다
        setSaving(false);
        setRestart(false);
        // 태블릿 2단은 새 목표(없으면 목록 첫 목표)의 상세까지 받아 둔다 — 캡처가 뼈대 상태로 찍히지 않게 (rv-137)
        const firstId = await getJson<{ id: string }[]>("/api/goals").then((l) => l[0]?.id).catch(() => undefined);
        await prime(["/api/goals", ...(newId ? [`/api/goals/${newId}`] : []), ...(firstId && firstId !== newId ? [`/api/goals/${firstId}`] : [])]);
        await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
        // 성공하면 목표 목록으로 가서 새 목표를 보인다 (F8 4단계)
        navigate(tabletNow && newId ? `/goal-detail?goal=${newId}` : "/goal-list");
        // 다시 시작한 목표는 바로 배치로 이어진다 (QA C-20)
        toast.show({ message: t(`${b}.detail.restarted-toast`), action: { label: t(`${b}.detail.restarted-action`), onClick: () => navigate("/week-plan") }, testid: "restarted-toast" });
      })
      .catch((e) => {
        setSaving(false);
        setErr(e);
      });
  };
  const doDelete = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await deleteOnce(`/api/past-goals/${id}`);
      await closeThen(() => setDel(false));
      onGone(id);
    } catch {
      setDel(false);
      toast.show({ message: t(`${b}.detail.delete-failed-toast`), action: { label: t("common.action.retry"), onClick: () => void doDelete() }, testid: "delete-failed-toast" });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  if (q.error) return q.status === 404 ? <GoneGoal to="/past-goals" /> : <ErrorState screen="past-goals" onRetry={q.reload} />;
  if (!d) return <SkeletonRows label={t(`${b}.loading.label`)} panels={[2, 2]} className="sk-detail" />;
  const g = d.goal;
  const keys = `${b}.detail.restart-form-sheet`;
  return (
    <section className="gd">
      <GoalCard
        variant="header-readonly"
        goal={g}
        period={t(`${b}.detail.goal-period`, { start: dateShort(g.start), end: dateShort(g.end) })}
        rateLabel={rateText(g.rate, t("common.rate-period.final"), (n) => t(`${b}.detail.goal-meter`, { n }))}
        menu={
          <MoreMenu
            ariaLabel={t(`${b}.detail.past-goal-menu.aria`, { name: g.name })}
            triggerTestid="past-goal-menu-button"
            contentTestid="past-goal-menu"
            items={[{ label: t(`${b}.detail.past-goal-menu.delete`), onClick: () => setDel(true), testid: "past-goal-delete-button", critical: true }]}
          />
        }
      />
      <section className="gd-subs">
        <h2 className="sec-title">{t(`${b}.detail.structure-title`)}</h2>
        {d.subGoals.map((s) => (
          <SurfacePanel key={s.id} className={`gd-sub g-${g.n}`}>
            <div className="gd-sub-head"><span className="gd-sub-tx"><strong>{s.name}</strong></span></div>
            <ul className="gd-checks">
              {s.checklists.map((c) => (
                <li key={c.id}><span className="gd-check-tx"><strong>{c.name}</strong><span>{t(`${b}.detail.checklist-count`, { total: c.total, done: c.done })}</span></span></li>
              ))}
            </ul>
          </SurfacePanel>
        ))}
      </section>
      <BrandActionButton size="large" className="gd-restart" onClick={() => { setErr(null); setRestart(true); }} data-testid="restart-button">
        {t(`${b}.detail.restart-button`)}
      </BrandActionButton>
      <FormSheet
        open={restart}
        onOpenChange={setRestart}
        testid="restart-form-sheet"
        title={t(`${keys}.title`)}
        saveLabel={t(`${keys}.save-button`)}
        saveTestid="restart-save-button"
        onSave={doRestart}
        saving={saving}
        saved={saved}
        disabled={!name.trim() || !period.start || !period.end}
        disabledReason={!name.trim() ? t(`${keys}.name-required-reason`) : t("common.reason.period-required")}
        errorText={err ? (err instanceof ApiError && err.status === 400 && nameLength(name) > NAME_MAX ? t("common.reason.name-too-long", { max: NAME_MAX }) : t(`${keys}.restart-save-error`)) : null}
        errorTestid="restart-save-error"
      >
        <p className="sec-sub">{t(`${keys}.description`)}</p>
        <TextInput label={t(`${keys}.name-label`)} value={name} onChange={setName} testid="restart-name-input" />
        <PeriodField
          label={t(`${keys}.period-label`)}
          placeholder={t(`${keys}.period-placeholder`)}
          period={period}
          onChange={setPeriod}
          keys={{ title: t(`${keys}.period-calendar.title`), start: t(`${keys}.period-calendar.start`), end: t(`${keys}.period-calendar.end`), done: t(`${keys}.period-calendar.done`) }}
          fieldTestid="restart-period-field"
          futureOnly
        />
      </FormSheet>
      <DeleteSheet
        open={del}
        busy={busy}
        target={del ? g : null}
        onClose={() => setDel(false)}
        title={t(`${b}.detail.delete-confirm-sheet.title`)}
        description={t(`${b}.detail.delete-confirm-sheet.description`)}
        counts={t(`${b}.detail.delete-confirm-sheet.description-counts`, d.counts)}
        cancel={t(`${b}.detail.delete-confirm-sheet.cancel`)}
        confirm={t(`${b}.detail.delete-confirm-sheet.delete-confirm-button`)}
        onConfirm={() => void doDelete()}
      />
    </section>
  );
}

export default function PastGoalsScreen() {
  const q = useFetch<PastList>("/api/past-goals");
  const loc = useLocation();
  const tablet = useIsTablet();
  const items = q.data?.items ?? [];
  const toast = useToast();
  const toggleIn = useToggleIn();
  const [exiting, setExiting] = useState<string | null>(null);
  const selected = q.data?.selected !== exiting ? q.data?.selected : null;
  const chosen = loc.params.get("goal") ?? selected ?? (tablet ? (items.find((x) => x.id !== exiting)?.id ?? null) : null);

  const finishExit = (id: string) => {
    q.set((p) => ({ items: p.items.filter((x) => x.id !== id), selected: null }));
    setExiting(null);
    q.reload();
  };
  // 지운 목표는 목록에서 접혀 사라지고 알린다 (QA C-04). 지운 상세 주소는 기록에서 바꿔치기한다 (C-23)
  const onGone = (id: string) => {
    const at = items.findIndex((x) => x.id === id);
    const next = tablet ? (items[at + 1] ?? items[at - 1])?.id : undefined;
    if (reducedMotion()) finishExit(id);
    else setExiting(id);
    navigate(next ? `/past-goals?goal=${next}` : "/past-goals", { replace: true });
    toast.show({ message: t(`${b}.detail.deleted-toast`), testid: "past-goal-deleted-toast" });
  };

  const shell = (children: React.ReactNode, back?: { label: string; to: string }) => (
    <AppShell current="goal-list" title={t(`${b}.default.screen-title`)} back={back}>
      {children}
    </AppShell>
  );
  if (q.error) return shell(<SkeletonScreen title={t(`${b}.default.screen-title`)}><ErrorState screen="past-goals" onRetry={q.reload} /></SkeletonScreen>);
  if (!q.data) {
    const listSk = (
      <SkeletonScreen title={t(`${b}.default.screen-title`)}>
        {toggleIn ? <ProgressToggle current="past" /> : null}
        <SkeletonRows label={t(`${b}.loading.label`)} panels={[2, 2, 2]} className="sk-goals" />
      </SkeletonScreen>
    );
    if (!tablet) return shell(<div className="gl-single">{listSk}</div>);
    return shell(
      <div className="gl-split">
        <div className="gl-left">{listSk}</div>
        <div className="gl-right"><SkeletonRows label={t(`${b}.loading.label`)} panels={[2, 2]} className="sk-detail" /></div>
      </div>,
    );
  }
  if (items.length === 0)
    return shell(
      // 지난 목표가 없어도 전환은 채워진 목록과 같은 자리에 — 방금 누른 단추가 사라지지 않게 (26.10 · rv-166)
      <section className="gl-list gl-empty">
        <h1 className="h1 h1-tab">{t(`${b}.default.screen-title`)}</h1>
        <ProgressToggle current="past" />
        <div className="gl-cards" data-toggle-in={toggleIn}>
          <StateArt
            kind="empty"
            asset="hero-empty-box"
            title={t(`${b}.empty.state-title`)}
            description={t(`${b}.empty.state-desc`)}
            action={
              <BrandActionButton size="large" onClick={() => navigate("/goal-list")} data-testid="go-goal-list-button">
                {t(`${b}.empty.go-goal-list`)}
              </BrandActionButton>
            }
          />
        </div>
      </section>,
    );

  const list = (
    <section className="gl-list">
      <h1 className="h1 h1-tab">{t(`${b}.default.screen-title`)}</h1>
      <ProgressToggle current="past" />
      <div className="gl-cards rows-collapse" data-toggle-in={toggleIn}>
        {items.map((g) => {
          const rate = rateText(g.rate, t("common.rate-period.final"), (n) => t(`${b}.default.past-goal-rate`, { n }));
          return (
            <RowCollapse key={g.id} present={exiting !== g.id} onExited={() => finishExit(g.id)}>
              <GoalCard
                variant="list"
                goal={g}
                period={endedLabel(g.end)}
                // 링 안 숫자 + 아래 라벨 (D-02)
                rateLabel={rate}
                rateCaption={t(`${b}.default.past-goal-rate-label`)}
                rateAria={rate}
                selected={chosen === g.id}
                onOpen={() => navigate(`/past-goals?goal=${g.id}`)}
                testid="past-goal-card"
              />
            </RowCollapse>
          );
        })}
      </div>
    </section>
  );
  if (tablet)
    return shell(
      <div className="gl-split">
        <div className="gl-left">{list}</div>
        <div className="gl-right" data-toggle-in={toggleIn}>{chosen ? <PastDetailPane key={chosen} id={chosen} onGone={onGone} /> : null}</div>
      </div>,
    );
  if (chosen)
    return shell(
      <div className="gl-single">
        <PastDetailPane key={chosen} id={chosen} onGone={onGone} />
      </div>,
      { label: t(`${b}.detail.back`), to: "/past-goals" },
    );
  return shell(<div className="gl-single">{list}</div>);
}
