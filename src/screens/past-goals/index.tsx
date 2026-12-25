import { rateText } from "../../lib/rate.ts";
import { useEffect, useState } from "react";
import { ActionButton } from "@seed-design/react";
import { getJson, prime, send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { TODAY, addDays, dateShort, monthOf, yearOf } from "../../lib/dates.ts";
import { FormSheet, PeriodField, TextInput, type Period } from "../../lib/forms.tsx";
import { MoreMenu } from "../../lib/menu.tsx";
import { navigate, useLocation } from "../../lib/router.tsx";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { useToast } from "../../lib/toast.tsx";
import { useSaveBeat } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GoalCard, type GoalInfo } from "../../components/custom/GoalCard/index.tsx";
import { ProgressToggle } from "../_shared/goals.tsx";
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

function PastDetailPane({ id, onGone }: { id: string; onGone: () => void }) {
  const q = useFetch<PastDetail>(`/api/past-goals/${id}`);
  const toast = useToast();
  const tabletNow = useIsTablet();
  const [restart, setRestart] = useState(false);
  const [name, setName] = useState("");
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  const [err, setErr] = useState(false);
  const [del, setDel] = useState(false);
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
    setErr(false);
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
        toast.show({ message: t(`${b}.detail.restarted-toast`), testid: "restarted-toast" });
      })
      .catch(() => {
        setSaving(false);
        setErr(true);
      });
  };
  const doDelete = () => {
    send("DELETE", `/api/past-goals/${id}`)
      .then(() => {
        setDel(false);
        onGone();
      })
      .catch(() => {
        setDel(false);
        toast.show({ message: t(`${b}.detail.delete-failed-toast`), action: { label: t("common.action.retry"), onClick: doDelete }, testid: "delete-failed-toast" });
      });
  };

  if (q.error) return <ErrorState screen="past-goals" onRetry={q.reload} />;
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
      <BrandActionButton size="large" className="gd-restart" onClick={() => { setErr(false); setRestart(true); }} data-testid="restart-button">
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
        errorText={err ? t(`${keys}.restart-save-error`) : null}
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
      <Sheet
        open={del}
        onOpenChange={setDel}
        testid="delete-confirm-sheet"
        title={t(`${b}.detail.delete-confirm-sheet.title`)}
        description={t(`${b}.detail.delete-confirm-sheet.description`)}
        counts={t(`${b}.detail.delete-confirm-sheet.description-counts`, d.counts)}
        footer={
          <div className="sheet-actions">
            <ActionButton variant="neutralWeak" size="large" onClick={() => setDel(false)}>{t(`${b}.detail.delete-confirm-sheet.cancel`)}</ActionButton>
            <ActionButton variant="criticalSolid" size="large" onClick={doDelete} data-testid="delete-confirm-button">{t(`${b}.detail.delete-confirm-sheet.delete-confirm-button`)}</ActionButton>
          </div>
        }
      />
    </section>
  );
}

export default function PastGoalsScreen() {
  const q = useFetch<PastList>("/api/past-goals");
  const loc = useLocation();
  const tablet = useIsTablet();
  const items = q.data?.items ?? [];
  const chosen = loc.params.get("goal") ?? q.data?.selected ?? (tablet ? (items[0]?.id ?? null) : null);

  const shell = (children: React.ReactNode, back?: { label: string; to: string }) => (
    <AppShell current="goal-list" title={t(`${b}.default.screen-title`)} back={back}>
      {children}
    </AppShell>
  );
  if (q.error) return shell(<SkeletonScreen title={t(`${b}.default.screen-title`)}><ErrorState screen="past-goals" onRetry={q.reload} /></SkeletonScreen>);
  if (!q.data) {
    const listSk = (
      <SkeletonScreen title={t(`${b}.default.screen-title`)}>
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
      <SkeletonScreen title={t(`${b}.default.screen-title`)}>
      <div className="td-state">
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
      </SkeletonScreen>,
    );

  const list = (
    <section className="gl-list">
      <div className="gl-head"><h1 className="h1 h1-tab">{t(`${b}.default.screen-title`)}</h1></div>
      <ProgressToggle current="past" />
      <div className="gl-cards">
        {items.map((g) => (
          <GoalCard
            key={g.id}
            variant="list"
            goal={g}
            period={endedLabel(g.end)}
            rateLabel={rateText(g.rate, t("common.rate-period.final"), (n) => t(`${b}.default.past-goal-rate`, { n }))}
            selected={chosen === g.id}
            onOpen={() => navigate(`/past-goals?goal=${g.id}`)}
            testid="past-goal-card"
          />
        ))}
      </div>
    </section>
  );
  if (tablet)
    return shell(
      <div className="gl-split">
        <div className="gl-left">{list}</div>
        <div className="gl-right">{chosen ? <PastDetailPane key={chosen} id={chosen} onGone={() => navigate("/past-goals")} /> : null}</div>
      </div>,
    );
  if (chosen)
    return shell(
      <div className="gl-single">
        <PastDetailPane key={chosen} id={chosen} onGone={() => navigate("/past-goals")} />
      </div>,
      { label: t(`${b}.detail.back`), to: "/past-goals" },
    );
  return shell(<div className="gl-single">{list}</div>);
}
