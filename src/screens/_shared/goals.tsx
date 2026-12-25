import { rateAriaText, rateText, type Rate } from "../../lib/rate.ts";
import { useEffect, useRef, useState } from "react";
import { ActionButton, SegmentedControl } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { TODAY, WEEKDAYS, addDays, dateShort, weekdayOf, weekdayShort, type Weekday } from "../../lib/dates.ts";
import { FormSheet, PeriodField, TextInput, useDraftKeep, type Period } from "../../lib/forms.tsx";
import { MoreMenu } from "../../lib/menu.tsx";
import { navigate, useLocation } from "../../lib/router.tsx";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { useToast } from "../../lib/toast.tsx";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { ColorSwatchPicker } from "../../components/custom/ColorSwatchPicker/index.tsx";
import { firstFreeColor } from "../../lib/goalColor.ts";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";
import { reducedMotion, useSaveBeat } from "../../lib/motion.ts";
import { CategoryChips } from "../../components/custom/CategoryChip/index.tsx";
import type { Category } from "../../lib/goalIcon.ts";
import { GoalCard, type GoalInfo } from "../../components/custom/GoalCard/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";

type Goal = GoalInfo & { start: string; end: string };
type Checklist = { id: string; name: string; days: Weekday[]; count: number };
type Sub = { id: string; name: string; start: string; end: string; rate: Rate; checklists: Checklist[] };
type Detail = { goal: Goal; subGoals: Sub[] };

const calKeys = (base: string) => ({
  title: t(`${base}.period-calendar.title`),
  start: t(`${base}.period-calendar.start`),
  end: t(`${base}.period-calendar.end`),
  done: t(`${base}.period-calendar.done`),
});

/** 목록 머리의 [진행 중][지난 목표] 전환 — 지난 목표로 들어가는 앱 안 길 (F8 1단계 · past-goals-link) */
export function ProgressToggle({ current }: { current: "ongoing" | "past" }) {
  return (
    <div className="gl-toggle">
      <SegmentedControl.Root
        defaultValue={current}
        aria-label={t("common.progress.ongoing") + " · " + t("common.progress.past")}
        onValueChange={(v) => {
          if (v === "past" && current !== "past") navigate("/past-goals");
          if (v === "ongoing" && current !== "ongoing") navigate("/goal-list");
        }}
      >
        <SegmentedControl.Indicator />
        <SegmentedControl.Item value="ongoing" data-testid="goal-list-link">
          <SegmentedControl.ItemHiddenInput />
          {t("common.progress.ongoing")}
        </SegmentedControl.Item>
        <SegmentedControl.Item value="past" data-testid="past-goals-link">
          <SegmentedControl.ItemHiddenInput />
          {t("common.progress.past")}
        </SegmentedControl.Item>
      </SegmentedControl.Root>
    </div>
  );
}

// ── 주요목표 폼 · 삭제 ───────────────────────────────────────
function GoalForm({ base, mode, goal, goals = [], open, onClose, onSaved }: { base: string; mode: "add" | "edit"; goal?: Goal; /** 지금 있는 목표들 — 쓰는 중인 색을 알리고 새 목표의 기본 색을 고른다 */ goals?: Goal[]; open: boolean; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [n, setN] = useState<number>(1);
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  // 추가 폼은 분야를 미리 고르지 않는다 — 안 고르고 저장하면 안내가 뜨고 초점이 칩 줄로 간다 (design-rules 24.3 ②)
  const [category, setCategory] = useState<Category | null>(null);
  const [needCategory, setNeedCategory] = useState(0);
  const [err, setErr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, beat] = useSaveBeat();
  const k = `${base}.goal-form-sheet.${mode}`;
  const toast = useToast();
  const usedBy: Record<number, string> = {};
  for (const g of goals) if (g.id !== goal?.id) usedBy[g.n] = g.name;
  const draft = useDraftKeep();
  const draftKey = `${mode}:${goal?.id ?? ""}`;
  useEffect(() => {
    if (open) {
      setErr(false);
      setNeedCategory(0);
      if (draft.has(draftKey)) return; // 닫았다 다시 열면 입력값 유지 (rv-19)
      setName(goal?.name ?? "");
      setCategory(mode === "edit" ? (goal?.category ?? "other") : null);
      setN(goal?.n ?? firstFreeColor(goals.map((g) => g.n)));
      // 새 목표는 기본 기간(오늘부터 12주)을 미리 넣는다 — 기간 없이 저장되지 않게 (wk-28)
      setPeriod({ start: goal?.start ?? (mode === "add" ? TODAY : null), end: goal?.end ?? (mode === "add" ? addDays(TODAY, 83) : null) });
      setErr(false);
    }
  }, [open, goal]);
  const save = async () => {
    if (!category) {
      setNeedCategory((v) => v + 1);
      return;
    }
    setSaving(true);
    try {
      if (mode === "add") await send("POST", "/api/goals", { name, n, category, start: period.start, end: period.end });
      else await send("PUT", `/api/goals/${goal?.id}`, { name, n, category, start: period.start, end: period.end });
      await beat();
      setSaving(false);
      draft.clear();
      onSaved();
      onClose();
      if (mode === "add") toast.show({ message: t("screens.goal-list.default.goal-added-toast"), testid: "goal-added-toast" });
    } catch {
      setSaving(false);
      setErr(true);
    }
  };
  return (
    <FormSheet
      open={open}
      onOpenChange={(o) => { if (!o) { draft.dismiss(draftKey); onClose(); } }}
      testid={mode === "edit" ? "goal-edit-sheet" : "goal-form-sheet"}
      title={t(`${k}.title`)}
      saveLabel={t(`${k}.save-button`)}
      saveTestid="goal-save-button"
      onSave={save}
      saving={saving}
      saved={saved}
      disabled={!name.trim() || !period.start || !period.end}
      disabledReason={t(!name.trim() ? "common.reason.name-required" : "common.reason.period-required")}
      errorText={err ? t(`${k}.form-save-error`) : null}
      errorTestid="form-save-error"
    >
      <TextInput label={t(`${k}.name-label`)} placeholder={t(`${k}.name-placeholder`)} value={name} onChange={setName} testid="goal-name-input" />
      <div className="field">
        <span className="field-label" id="goal-category-label">{t(`${k}.category-label`)}</span>
        <CategoryChips
          value={category}
          onChange={(c) => { setCategory(c); setNeedCategory(0); }}
          ariaLabel={t(`${k}.category-aria`)}
          focusFirst={needCategory}
          note={needCategory > 0 && !category ? t(`${k}.category-required-note`) : null}
        />
      </div>
      <PeriodField label={t(`${k}.period-label`)} placeholder={t(`${k}.period-placeholder`)} period={period} onChange={setPeriod} keys={calKeys(k)} fieldTestid="goal-period-field" futureOnly={mode === "add"} />
      <div className="field">
        <span className="field-label" id="goal-color-label">{t(`${k}.color-label`)}</span>
        <ColorSwatchPicker value={n} onChange={setN} labelledBy="goal-color-label" usedBy={usedBy} />
      </div>
    </FormSheet>
  );
}

function DeleteSheet({ title, description, counts, open, onClose, onConfirm, cancel, confirm }: { title: string; description: string; counts?: string; open: boolean; onClose: () => void; onConfirm: () => void; cancel: string; confirm: string }) {
  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      testid="delete-confirm-sheet"
      title={title}
      description={description}
      counts={counts}
      footer={
        <div className="sheet-actions">
          <ActionButton variant="neutralWeak" size="large" onClick={onClose} data-testid="delete-cancel-button">
            {cancel}
          </ActionButton>
          <ActionButton variant="criticalSolid" size="large" onClick={onConfirm} data-testid="delete-confirm-button">
            {confirm}
          </ActionButton>
        </div>
      }
    />
  );
}

// ── 목록 ─────────────────────────────────────────────────────
export function GoalListPane({ selectedId, onOpen, onDeleted, refreshKey = 0 }: { selectedId: string | null; onOpen: (id: string) => void; onDeleted?: (nextSelected: string | null) => void; /** 값이 바뀌면 목록을 다시 불러온다 (상세에서 고친 뒤 이번 주 % 갱신) */ refreshKey?: number }) {
  const q = useFetch<Goal[]>("/api/goals");
  const firstKey = useRef(refreshKey);
  useEffect(() => {
    if (refreshKey !== firstKey.current) q.reload();
  }, [refreshKey]);
  const toast = useToast();
  const [form, setForm] = useState<{ mode: "add" | "edit"; goal?: Goal } | null>(null);
  const [del, setDel] = useState<Goal | null>(null);
  const list = q.data;
  // 삭제하려는 목표의 실제 세부목표 · 체크리스트 · 기록 수 — 상세 데이터에서 가져온다
  const delQ = useFetch<{ counts: { sub: number; check: number; log: number } }>(del ? `/api/goals/${del.id}` : null);
  const delCounts = del ? delQ.data?.counts : undefined;
  const stateKey = list && list.length === 0 ? "empty" : "default";
  const base = `screens.goal-list.${stateKey}`;

  const doDelete = async (g: Goal) => {
    try {
      await send("DELETE", `/api/goals/${g.id}`);
      setDel(null);
      // 선택한 목표를 지웠으면 다음 목표(없으면 바로 위)가 선택된다 (goal 2단 규칙)
      const rest = (list ?? []).filter((x) => x.id !== g.id);
      const idx = (list ?? []).findIndex((x) => x.id === g.id);
      onDeleted?.(selectedId === g.id ? (rest[idx] ?? rest[idx - 1] ?? null)?.id ?? null : selectedId);
      q.reload();
    } catch {
      setDel(null);
      toast.show({ message: t("screens.goal-list.default.delete-failed-toast"), action: { label: t("common.action.retry"), onClick: () => doDelete(g) }, testid: "delete-failed-toast" });
    }
  };

  if (q.error) return <SkeletonScreen title={t("screens.goal-list.default.screen-title")}><ErrorState screen="goal-list" onRetry={q.reload} /></SkeletonScreen>;
  if (!list)
    return (
      <SkeletonScreen title={t("screens.goal-list.default.screen-title")}>
        <SkeletonRows label={t("screens.goal-list.loading.label")} panels={[2, 2, 2]} className="sk-goals" />
      </SkeletonScreen>
    );

  if (list.length === 0) {
    return (
      <SkeletonScreen title={t("screens.goal-list.default.screen-title")}>
        <StateArt
          kind="empty"
          asset="hero-flag"
          title={t("screens.goal-list.empty.state-title")}
          description={t("screens.goal-list.empty.state-desc")}
          action={
            <BrandActionButton size="large" onClick={() => setForm({ mode: "add" })} data-testid="create-goal-button">
              {t("screens.goal-list.empty.create-goal")}
            </BrandActionButton>
          }
        />
        <GoalForm base={base} mode="add" goals={list} open={!!form} onClose={() => setForm(null)} onSaved={q.reload} />
      </SkeletonScreen>
    );
  }
  return (
    <section className="gl-list">
      <div className="gl-head">
        <h1 className="h1 h1-tab">{t("screens.goal-list.default.screen-title")}</h1>
        <ActionButton variant="neutralWeak" size="small" className="touch-44" onClick={() => setForm({ mode: "add" })} data-testid="add-goal-button">
          <GlyphIcon name="plus" size={20} />
          {t("screens.goal-list.default.add-goal-button")}
        </ActionButton>
      </div>
      <ProgressToggle current="ongoing" />
      <div className="gl-cards">
        {list.map((g) => (
          <GoalCard
            key={g.id}
            variant="list"
            goal={g}
            period={t("screens.goal-list.default.goal-period", { start: dateShort(g.start), end: dateShort(g.end) })}
            rateLabel={rateText(g.rate, t("common.rate-period.week"), (n) => t("screens.goal-list.default.goal-rate", { n }))}
            rateCaption={t("screens.goal-list.default.goal-rate-caption")}
            rateAria={rateAriaText(g.rate, t("common.rate-period.week"), g.name, (n) => t("screens.goal-list.default.goal-rate-aria", { name: g.name, n }))}
            selected={selectedId === g.id}
            onOpen={() => onOpen(g.id)}
            menu={
              <MoreMenu
                ariaLabel={t("screens.goal-list.default.goal-menu.aria", { name: g.name })}
                triggerTestid="goal-menu-button"
                contentTestid="goal-menu"
                items={[
                  { label: t("screens.goal-list.default.goal-menu.edit"), onClick: () => setForm({ mode: "edit", goal: g }), testid: "goal-edit-button" },
                  { label: t("screens.goal-list.default.goal-menu.delete"), onClick: () => setDel(g), testid: "goal-delete-button", critical: true },
                ]}
              />
            }
          />
        ))}
      </div>
      <GoalForm base={base} mode={form?.mode ?? "add"} goal={form?.goal} goals={list} open={!!form} onClose={() => setForm(null)} onSaved={q.reload} />
      <DeleteSheet
        open={!!del}
        onClose={() => setDel(null)}
        title={t("screens.goal-list.default.delete-confirm-sheet.title")}
        description={t("screens.goal-list.default.delete-confirm-sheet.description")}
        counts={delCounts ? t("screens.goal-list.default.delete-confirm-sheet.description-counts", delCounts) : undefined}
        cancel={t("screens.goal-list.default.delete-confirm-sheet.cancel")}
        confirm={t("screens.goal-list.default.delete-confirm-sheet.delete-confirm-button")}
        onConfirm={() => del && doDelete(del)}
      />
    </section>
  );
}

// ── 상세 ─────────────────────────────────────────────────────
type SubForm = { mode: "add" | "edit"; sub?: Sub };
type CheckForm = { mode: "add" | "edit"; sub: Sub; item?: Checklist };

export function GoalDetailPane({ goalId, onChanged }: { goalId: string; /** 체크리스트 · 세부목표를 고친 뒤 불러 목록 % 를 새로 받게 한다 */ onChanged?: () => void }) {
  const q = useFetch<Detail>(`/api/goals/${goalId}`);
  const toast = useToast();
  const [subForm, setSubForm] = useState<SubForm | null>(null);
  const [checkForm, setCheckForm] = useState<CheckForm | null>(null);
  const d = q.data;

  // #5 체크리스트 줄 삭제는 접힌 뒤 목록에서 빠지고, 방금 더한 줄은 펼쳐져 들어온다 (처음 불러온 줄은 재생 없음)
  const [exiting, setExiting] = useState<Set<string>>(new Set());
  const exitWait = useRef(new Map<string, () => void>());
  const known = useRef<{ goal: string; ids: Set<string> } | null>(null);
  if (d && (!known.current || known.current.goal !== goalId)) known.current = { goal: goalId, ids: new Set(d.subGoals.flatMap((s) => [s.id, ...s.checklists.map((c) => c.id)])) };
  const isNew = (id: string) => !!known.current && !known.current.ids.has(id);
  useEffect(() => {
    d?.subGoals.forEach((s) => {
      known.current?.ids.add(s.id);
      s.checklists.forEach((c) => known.current?.ids.add(c.id));
    });
  });
  const dropItem = (id: string) => q.set((p) => ({ ...p, subGoals: p.subGoals.filter((s) => s.id !== id).map((s) => ({ ...s, checklists: s.checklists.filter((c) => c.id !== id) })) }));
  const finishExit = (id: string) => {
    dropItem(id);
    setExiting((cur) => {
      const next = new Set(cur);
      next.delete(id);
      return next;
    });
    exitWait.current.get(id)?.();
    exitWait.current.delete(id);
  };

  const removeItem = (id: string, collapse = false) => {
    const before = q.data;
    const fold = collapse && !reducedMotion();
    const exited = fold ? new Promise<void>((r) => exitWait.current.set(id, r)) : Promise.resolve();
    if (fold) setExiting((cur) => new Set(cur).add(id));
    else dropItem(id);
    const req = send("DELETE", `/api/items/${id}`);
    // 삭제 성공 토스트는 실제로 지워진 뒤에만 — 되돌리기는 서버에서 복원하고 다시 불러온다 (wk-14 · wk-30)
    req
      .then(() => exited)
      .then(() => {
        q.reload();
        onChanged?.();
        toast.show({
          message: t("screens.goal-detail.default.deleted-toast"),
          action: { label: t("common.action.undo"), onClick: () => void send("POST", `/api/items/${id}/restore`).catch(() => undefined).finally(() => { q.reload(); onChanged?.(); }) },
          testid: "deleted-toast",
        });
      })
      .catch(() => {
        exitWait.current.delete(id);
        setExiting((cur) => {
          const next = new Set(cur);
          next.delete(id);
          return next;
        });
        if (before) q.set(before);
        toast.show({ message: t("screens.goal-detail.default.delete-failed-toast"), action: { label: t("common.action.retry"), onClick: () => removeItem(id, collapse) }, testid: "delete-failed-toast" });
      });
  };

  if (q.error) return <ErrorState screen="goal-detail" onRetry={q.reload} />;
  if (!d) return <SkeletonRows label={t("screens.goal-detail.loading.label")} panels={["ring", 3, 3]} className="sk-detail" />;
  const g = d.goal;
  const empty = d.subGoals.length === 0;
  const base = empty ? "screens.goal-detail.empty" : "screens.goal-detail.default";

  return (
    <section className="gd">
      <GoalCard
        variant="header"
        goal={g}
        categoryLabel={t(`common.category.${g.category ?? "other"}`)}
        categoryAria={t("screens.goal-detail.default.category-aria", { category: t(`common.category.${g.category ?? "other"}`) })}
        period={t("screens.goal-detail.default.goal-period", { start: dateShort(g.start), end: dateShort(g.end) })}
        rateLabel={rateText(g.rate, t("common.rate-period.total"), (n) => t("screens.goal-detail.default.goal-meter", { n }))}
        rateAria={rateAriaText(g.rate, t("common.rate-period.total"), g.name, (n) => t("screens.goal-detail.default.goal-meter-aria", { name: g.name, n }))}
      />
      {empty ? (
        <StateArt
          kind="empty"
          asset="hero-notebook"
          title={t("screens.goal-detail.empty.state-title")}
          description={t("screens.goal-detail.empty.state-desc")}
          action={
            <BrandActionButton size="large" onClick={() => setSubForm({ mode: "add" })} data-testid="add-sub-goal-button">
              {t("screens.goal-detail.empty.add-sub-goal")}
            </BrandActionButton>
          }
        />
      ) : (
        <section className="gd-subs">
          <h2 className="sec-title">{t("screens.goal-detail.default.sub-goal-title")}</h2>
          <div className="gd-sub-list">
          {d.subGoals.map((s) => (
            <RowCollapse key={s.id} enter={isNew(s.id)} present={!exiting.has(s.id)} onExited={() => finishExit(s.id)}>
            <SurfacePanel className={`gd-sub g-${g.n}`}>
              <div className="gd-sub-head">
                <span className="gd-sub-tx">
                  <strong>{s.name}</strong>
                  <span className="num" aria-label={rateAriaText(s.rate, t("common.rate-period.total"), s.name, (n) => t("screens.goal-detail.default.sub-goal-rate-aria", { name: s.name, n }))}>{rateText(s.rate, t("common.rate-period.total"), (n) => t("screens.goal-detail.default.sub-goal-rate", { n }))}</span>
                </span>
                <MoreMenu
                  ariaLabel={t("screens.goal-detail.default.item-menu.aria", { name: s.name })}
                  triggerTestid="sub-goal-menu-button"
                  contentTestid="sub-goal-menu"
                  items={[
                    { label: t("screens.goal-detail.default.item-menu.edit"), onClick: () => setSubForm({ mode: "edit", sub: s }), testid: "sub-goal-edit-button" },
                    { label: t("screens.goal-detail.default.item-menu.delete"), onClick: () => removeItem(s.id, true), testid: "sub-goal-delete-button", critical: true },
                  ]}
                />
              </div>
              <ul className="gd-checks gd-checks-collapse">
                {s.checklists.map((c) => (
                  <RowCollapse key={c.id} as="li" enter={isNew(c.id)} present={!exiting.has(c.id)} onExited={() => finishExit(c.id)}>
                    <div className="gd-check-li">
                    {/* 행 전체를 누르면 메뉴가 열린다 — 점 세 개 버튼 없음 */}
                    <MoreMenu
                      ariaLabel={t("screens.goal-detail.default.item-menu.aria", { name: c.name })}
                      triggerTestid="item-menu-button"
                      contentTestid="item-menu"
                      triggerClassName="row-trigger gd-check-row"
                      items={[
                        { label: t("screens.goal-detail.default.item-menu.edit"), onClick: () => setCheckForm({ mode: "edit", sub: s, item: c }), testid: "item-edit-button" },
                        { label: t("screens.goal-detail.default.item-menu.delete"), onClick: () => removeItem(c.id, true), testid: "item-delete-button", critical: true },
                      ]}
                    >
                      <span className="gd-check-tx">
                        <strong>{c.name}</strong>
                        <span>{c.days.length ? t("screens.goal-detail.default.checklist-repeat-days", { days: c.days.map((w) => weekdayShort(w)).join(" · ") }) : t("screens.goal-detail.default.checklist-repeat-count", { n: c.count })}</span>
                      </span>
                    </MoreMenu>
                    </div>
                  </RowCollapse>
                ))}
              </ul>
              <ActionButton variant="neutralWeak" size="xsmall" className="gd-add" onClick={() => setCheckForm({ mode: "add", sub: s })} data-testid="add-checklist-button">
                <GlyphIcon name="plus" size={16} />
                {t("screens.goal-detail.default.add-checklist-button")}
              </ActionButton>
            </SurfacePanel>
            </RowCollapse>
          ))}
          </div>
          <ActionButton variant="neutralWeak" size="small" className="gd-add-sub" onClick={() => setSubForm({ mode: "add" })} data-testid="add-sub-goal-button">
            <GlyphIcon name="plus" size={20} />
            {t("screens.goal-detail.default.add-sub-goal-button")}
          </ActionButton>
        </section>
      )}
      <SubGoalForm
        base={`${base}.sub-goal-form-sheet`}
        goalId={g.id}
        goalPeriod={{ start: g.start, end: g.end }}
        form={subForm}
        onClose={() => setSubForm(null)}
        onSaved={(mode) => {
          q.reload();
          onChanged?.();
          if (mode === "add") toast.show({ message: t(`screens.goal-detail.${empty ? "empty" : "default"}.sub-goal-added-toast`), testid: "sub-goal-added-toast" });
        }}
      />
      <ChecklistForm
        form={checkForm}
        onClose={() => setCheckForm(null)}
        onSaved={(mode) => {
          q.reload();
          onChanged?.();
          toast.show({ message: t(`screens.goal-detail.default.checklist-${mode === "add" ? "added" : "edited"}-toast`), testid: `checklist-${mode === "add" ? "added" : "edited"}-toast` });
        }}
      />
    </section>
  );
}

function SubGoalForm({ base, goalId, goalPeriod, form, onClose, onSaved }: { base: string; goalId: string; goalPeriod: Period; form: SubForm | null; onClose: () => void; onSaved: (mode: "add" | "edit") => void }) {
  const [name, setName] = useState("");
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  const [err, setErr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, beat] = useSaveBeat();
  const mode = form?.mode ?? "add";
  const k = `${base}.${mode}`;
  const keyBase = base.includes(".empty.") && mode === "edit" ? base.replace(".empty.", ".default.") : base;
  const draft = useDraftKeep();
  const draftKey = `${mode}:${form?.sub?.id ?? ""}`;
  useEffect(() => {
    if (form) {
      setErr(false);
      if (draft.has(draftKey)) return; // 닫았다 다시 열면 입력값 유지 (rv-19)
      setName(form.sub?.name ?? "");
      setPeriod({ start: form.sub?.start ?? goalPeriod.start, end: form.sub?.end ?? goalPeriod.end });
      setErr(false);
    }
  }, [form]);
  const kk = `${keyBase}.${mode}`;
  const save = async () => {
    setSaving(true);
    try {
      if (mode === "add") await send("POST", `/api/goals/${goalId}/sub-goals`, { name, ...period });
      else await send("PUT", `/api/sub-goals/${form?.sub?.id}`, { name, ...period });
      await beat();
      setSaving(false);
      draft.clear();
      onSaved(mode);
      onClose();
    } catch {
      setSaving(false);
      setErr(true);
    }
  };
  void k;
  return (
    <FormSheet
      open={!!form}
      onOpenChange={(o) => { if (!o) { draft.dismiss(draftKey); onClose(); } }}
      testid="sub-goal-form-sheet"
      title={t(`${kk}.title`)}
      saveLabel={t(`${kk}.save-button`)}
      saveTestid="sub-goal-save-button"
      onSave={save}
      saving={saving}
      saved={saved}
      disabled={!name.trim()}
      disabledReason={t("common.reason.name-required")}
      errorText={err ? t(`${kk}.form-save-error`) : null}
      errorTestid="form-save-error"
    >
      <TextInput label={t(`${kk}.name-label`)} placeholder={t(`${kk}.name-placeholder`)} value={name} onChange={setName} testid="sub-goal-name-input" />
      <PeriodField label={t(`${kk}.period-label`)} placeholder={t(`${kk}.period-placeholder`)} period={period} onChange={setPeriod} keys={calKeys(kk)} fieldTestid="sub-goal-period-field" />
    </FormSheet>
  );
}

function ChecklistForm({ form, onClose, onSaved }: { form: CheckForm | null; onClose: () => void; onSaved: (mode: "add" | "edit") => void }) {
  const [name, setName] = useState("");
  const [repeat, setRepeat] = useState<"days" | "count">("days");
  const [days, setDays] = useState<Weekday[]>([]);
  const [count, setCount] = useState(3);
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  const [err, setErr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, beat] = useSaveBeat();
  const mode = form?.mode ?? "add";
  const k = `screens.goal-detail.default.checklist-form-sheet.${mode}`;
  const draft = useDraftKeep();
  const draftKey = `${mode}:${form?.item?.id ?? form?.sub.id ?? ""}`;
  useEffect(() => {
    if (form) {
      setErr(false);
      if (draft.has(draftKey)) return; // 닫았다 다시 열면 입력값 유지 (rv-19)
      setName(form.item?.name ?? "");
      // 새 체크리스트는 오늘 요일을 미리 골라 둔다 — 요일 0개로는 저장되지 않으므로 (wk-49)
      setDays(form.item?.days ?? [weekdayOf(TODAY)]);
      setCount(form.item?.count ?? 3);
      setRepeat(form.item && form.item.days.length === 0 ? "count" : "days");
      setPeriod({ start: form.sub.start, end: form.sub.end });
      setErr(false);
    }
  }, [form]);
  // 요일 지정 반복은 요일이 하나 이상이어야 저장된다 (wk-49 · 온보딩 wk-02 와 같은 규칙)
  const noDays = repeat === "days" && days.length === 0;
  const daysKey = "screens.goal-detail.default.checklist-form-sheet.days-required-reason";
  const daysReason = has(daysKey) ? t(daysKey) : "";
  const save = async () => {
    setSaving(true);
    try {
      if (mode === "add") await send("POST", `/api/sub-goals/${form?.sub.id}/checklists`, { name, repeat, days, count, ...period });
      else await send("PUT", `/api/checklists/${form?.item?.id}`, { name, repeat, days, count, ...period });
      await beat();
      setSaving(false);
      draft.clear();
      onSaved(mode);
      onClose();
    } catch {
      setSaving(false);
      setErr(true);
    }
  };
  return (
    <FormSheet
      open={!!form}
      onOpenChange={(o) => { if (!o) { draft.dismiss(draftKey); onClose(); } }}
      testid="checklist-form-sheet"
      title={t(`${k}.title`)}
      saveLabel={t(`${k}.save-button`)}
      saveTestid="checklist-save-button"
      onSave={save}
      saving={saving}
      saved={saved}
      disabled={!name.trim() || noDays}
      disabledReason={!name.trim() ? t("common.reason.name-required") : daysReason}
      errorText={err ? t(`${k}.form-save-error`) : null}
      errorTestid="form-save-error"
    >
      <TextInput label={t(`${k}.name-label`)} placeholder={t(`${k}.name-placeholder`)} value={name} onChange={setName} testid="checklist-name-input" />
      <div className="field">
        <span className="field-label">{t(`${k}.repeat-label`)}</span>
        <div className="seg2" role="radiogroup">
          <button type="button" role="radio" aria-checked={repeat === "days"} onClick={() => setRepeat("days")}>
            {t(`${k}.repeat-days`)}
          </button>
          <button type="button" role="radio" aria-checked={repeat === "count"} onClick={() => setRepeat("count")}>
            {t(`${k}.repeat-count`)}
          </button>
        </div>
        {repeat === "days" ? (
          <div className="chips chips-sm">
            {WEEKDAYS.map((w) => (
              <button key={w} type="button" className="chip-day" data-testid="repeat-day-chip" aria-pressed={days.includes(w)} onClick={() => setDays((cur) => (cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w]))}>
                <b>{weekdayShort(w)}</b>
              </button>
            ))}
          </div>
        ) : (
          <div className="chips chips-sm">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button key={n} type="button" className="chip-day" data-testid="repeat-count-chip" aria-pressed={count === n} onClick={() => setCount(n)}>
                <b className="num">{n}</b>
              </button>
            ))}
          </div>
        )}
      </div>
      <PeriodField label={t(`${k}.period-label`)} placeholder={t(`${k}.period-placeholder`)} period={period} onChange={setPeriod} keys={calKeys(k)} fieldTestid="checklist-period-field" />
    </FormSheet>
  );
}

// ── 화면 틀 ──────────────────────────────────────────────────
export function GoalsView({ mode }: { mode: "list" | "detail" }) {
  const loc = useLocation();
  const tablet = useIsTablet();
  const param = loc.params.get("goal");
  const listQ = useFetch<Goal[]>(tablet || mode === "list" || !param ? "/api/goals" : null);
  const [ver, setVer] = useState(0);
  const bump = () => setVer((v) => v + 1);
  const selected = param ?? (listQ.data?.[0]?.id ?? null);
  // ?goal= 없이 상세를 직접 열었는데 목표가 하나도 없으면 목록으로 돌려보낸다
  const noGoals = !param && mode === "detail" && !!listQ.data && listQ.data.length === 0;
  useEffect(() => {
    if (noGoals) navigate("/goal-list", { replace: true });
  }, [noGoals]);
  const open = (id: string) => navigate(`/goal-detail?goal=${id}`);

  if (!tablet) {
    if (mode === "list")
      return (
        <AppShell current="goal-list" title={t("screens.goal-list.default.screen-title")}>
          <div className="gl-single">
            <GoalListPane selectedId={null} onOpen={open} />
          </div>
        </AppShell>
      );
    return (
      <AppShell current="goal-list" title={t("screens.goal-list.default.screen-title")} back={{ label: t("screens.goal-detail.default.back"), to: "/goal-list" }}>
        <div className="gl-single">
          {selected ? <GoalDetailPane goalId={selected} /> : <SkeletonRows label={t("screens.goal-detail.loading.label")} panels={["ring", 3, 3]} className="sk-detail" />}
        </div>
      </AppShell>
    );
  }
  // tablet — 목록 + 상세 2단
  if (mode === "list" && listQ.data && listQ.data.length === 0)
    return (
      <AppShell current="goal-list">
        <div className="gl-single">
          <GoalListPane selectedId={null} onOpen={open} />
        </div>
      </AppShell>
    );
  if (mode === "list" && listQ.error)
    return (
      <AppShell current="goal-list">
        <SkeletonScreen title={t("screens.goal-list.default.screen-title")}><ErrorState screen="goal-list" onRetry={listQ.reload} /></SkeletonScreen>
      </AppShell>
    );
  return (
    <AppShell current="goal-list">
      <div className="gl-split">
        <div className="gl-left">
          <GoalListPane
            selectedId={selected}
            refreshKey={ver}
            onOpen={(id) => navigate(`/goal-detail?goal=${id}`)}
            onDeleted={(next) => {
              listQ.reload();
              if (next && next !== selected) navigate(`/goal-detail?goal=${next}`, { replace: true });
              else if (!next) navigate("/goal-list", { replace: true });
            }}
          />
        </div>
        <div className="gl-right">{selected ? <GoalDetailPane goalId={selected} onChanged={bump} /> : <SkeletonRows label={t("screens.goal-detail.loading.label")} panels={["ring", 3, 3]} className="sk-detail" />}</div>
      </div>
    </AppShell>
  );
}
