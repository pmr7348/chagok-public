import { checkIcon } from "../../lib/checkIcon.tsx";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActionButton, Checkbox, ControlChip, Menu, RadioGroupField, RadioSelectBox } from "@seed-design/react";
import { focusQuiet } from "../../lib/focus.ts";
import { ApiError, send, useFetch } from "../../lib/api.ts";
import { t } from "../../lib/content.ts";
import { iso, parse, dateLong, nextWeekStart, range as rangeLabel, weekDates, weekLabel, weekStart, weekdayOf, weekdayOrder, weekdayShort, type Weekday } from "../../lib/dates.ts";
import { allowedDays, canChooseStartWeek, firstPlacement, placeBase } from "./placement.ts";
import { useStepHistory, readDraft, clearDraft } from "./draft.ts";
import { clampName, PeriodField, TextInput, type Period } from "../../lib/forms.tsx";
import { Link, navigate, useLocation } from "../../lib/router.tsx";
import { API_LIVE } from "../../lib/env.ts";
import { BackButton, SkeletonRows } from "../../lib/shell.tsx";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { hasSession, setLoggedIn, takeFreshLogin } from "../../lib/session.ts";
import { Sheet } from "../../lib/sheet.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { BrandMark } from "../../components/custom/BrandMark/index.tsx";
import { DayTag, DayTagList } from "../../components/custom/DayTag/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { KakaoLoginButton } from "../../components/custom/KakaoLoginButton/index.tsx";
import { StateArt } from "../../components/custom/StateArt/index.tsx";
import { SplitToWeekArt } from "../../components/custom/SplitToWeekArt/index.tsx";
import { StepProgress } from "../../components/custom/StepProgress/index.tsx";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";
import { play, reducedMotion, shake, stepDirection, tokenMs } from "../../lib/motion.ts";
import { StartFrame } from "./StartFrame.tsx";
import type { GoalN } from "../../lib/goalColor.ts";
import { CATEGORIES as GOAL_CATEGORIES, iconFor, type Category as GoalCategory } from "../../lib/goalIcon.ts";
import { WeekStrip, type StripDay } from "../../components/custom/WeekStrip/index.tsx";

type Check = { id: string; name: string; days: string[]; sub?: string };
type Sub = { id: string; name: string; checklists: Check[] };
type Category = "all" | "health" | "study" | "reading" | "life";
type Sample = { id: string; n: GoalN; category: GoalCategory; name: string; subs: Sub[] };
const CATEGORIES: Category[] = ["all", "health", "study", "reading", "life"];
/** 필터 칩에는 「기타」가 없다 — 기타는 「전체」로 읽는다 */
const asFilter = (c: GoalCategory): Category => (c === "other" ? "all" : c);
type Step =
  | "login" | "login-error" | "goal-select" | "period" | "sub-goals" | "sub-goals-custom"
  | "checklists" | "checklists-custom" | "week-days" | "week-days-late" | "summary" | "save-error";
type Draft = {
  step: Step; goalId: string | null; customGoal: string; directGoal: boolean; directCat: GoalCategory | null; category: Category; period: Period;
  subs: string[]; customSubs: { id: string; name: string }[]; checks: string[]; customChecks: { id: string; name: string; sub: string }[];
  days: Record<string, Weekday[]>; nextWeek: boolean; typing: Record<string, string>; owner: string | null;
};
type Resp = {
  step: Step;
  /** 분야 칩 — 온보딩 안에서만 쓰고 저장하지 않는다 */
  category: Category;
  draft: { goal: Sample | null; start: string; end: string; subs: string[]; checklists: string[]; customSubs?: { id: string; name: string }[] };
  today: string;
  daysLeft: number;
  samples: Sample[];
};

const NUM: Partial<Record<Step, number>> = { "goal-select": 1, period: 2, "sub-goals": 3, "sub-goals-custom": 3, checklists: 4, "checklists-custom": 4, "week-days": 5, "week-days-late": 5, summary: 6, "save-error": 6 };
const b = "screens.start";

// 약관 전문을 보고 돌아오면 약관 시트가 열린 채 동의한 값이 남아 있다 (wk-01)
const STASH = "chagok.start.terms";
const readStash = (): { terms: boolean; privacy: boolean } | null => {
  try {
    const raw = sessionStorage.getItem(STASH);
    sessionStorage.removeItem(STASH);
    return raw ? (JSON.parse(raw) as { terms: boolean; privacy: boolean }) : null;
  } catch {
    return null;
  }
};

let directSeq = 0;
/** 직접 추가한 줄 하나 — 새로고침으로 되살린 줄과 id 가 겹치지 않게 시각을 섞는다 */
const directItem = (text: string) => {
  directSeq += 1;
  return { id: `u${Date.now().toString(36)}${directSeq}`, name: clampName(text.trim()) };
};
/** 단계 본문 묶음(제목 + 선택 영역) — 단계가 바뀌면 진행 방향 옆에서 32px 들어온다 (#4 · 세로 위치 y 는 그대로 · 머리 · 주 버튼은 이 밖) */
function StepSlide({ step, children }: { step: Step; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(step);
  useLayoutEffect(() => {
    if (prev.current === step) return;
    const dir = stepDirection(prev.current, step);
    prev.current = step;
    play(ref.current, "data-step", dir, tokenMs("d5") + tokenMs("d1"));
  }, [step]);
  return (
    <div className="stage-group" data-testid="stage-group" ref={ref}>
      {children}
    </div>
  );
}

/** 직접 추가 줄 — 이름만 적어 목록에 더한다 (묶음마다 따로 입력값을 가진다). 줄은 추가 때 펼쳐지고 삭제 때 접힌다 (#5) */
function DirectRow<T extends { id: string; name: string }>({ keyBase, list, onChange, open, text, onText }: { keyBase: string; list: T[]; onChange: (v: T[]) => void; open: boolean; /** 적는 중인 글 — 주 버튼이 함께 추가할 수 있게 부모가 갖는다 */ text: string; onText: (v: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const added = useRef(new Set<string>()); // 방금 더한 줄만 펼쳐진다 — 처음 그려지는 줄 · 불러온 줄은 재생 없음
  const [leaving, setLeaving] = useState<Set<string>>(new Set());
  const latest = useRef(list);
  latest.current = list;
  // 항목을 빼면 초점을 다음(없으면 이전) 항목의 [빼기] 로, 하나도 안 남으면 입력 칸으로 (wk-60) — 줄은 접히는 동안만 남는다
  const removeAt = (i: number) => {
    const id = list[i].id;
    setLeaving((cur) => new Set(cur).add(id));
    window.setTimeout(() => {
      const dels = root.current?.querySelectorAll<HTMLElement>(".direct-list > li:not([data-phase='exiting']) .direct-del");
      (dels && dels.length ? dels[Math.min(i, dels.length - 1)] : root.current?.querySelector<HTMLElement>("input"))?.focus();
    }, 0);
  };
  const finish = (id: string) => {
    onChange(latest.current.filter((c) => c.id !== id));
    setLeaving((cur) => {
      const next = new Set(cur);
      next.delete(id);
      return next;
    });
  };
  // 주 버튼이 대신 추가한 줄도 펼쳐진다 — 부모가 더한 줄은 처음 보일 때 표시한다
  const seen = useRef(new Set(list.map((c) => c.id)));
  for (const c of list) if (!seen.current.has(c.id)) {
    seen.current.add(c.id);
    added.current.add(c.id);
  }
  const add = () => {
    if (!text.trim()) return;
    onChange([...list, directItem(text) as T]);
    onText("");
  };
  return (
    <div className="direct" data-open={open} ref={root}>
      <p className="direct-label"><GlyphIcon name="plus" size={20} />{t(`${keyBase}.direct-add-row`)}</p>
      <div className="direct-input">
        <TextInput placeholder={t(`${keyBase}.direct-add-placeholder`)} value={text} onChange={onText} onEnter={add} testid="direct-add-input" />
        <ActionButton variant="neutralWeak" size="medium" disabled={!text.trim()} onClick={add} data-testid="direct-add-button">
          <GlyphIcon name="plus" size={20} />
          <span className="visually-hidden">{t(`${keyBase}.direct-add-row`)}</span>
        </ActionButton>
      </div>
      {list.length ? (
        <ul className="direct-list">
          {list.map((c, i) => (
            <RowCollapse key={c.id} as="li" enter={added.current.has(c.id)} present={!leaving.has(c.id)} onExited={() => finish(c.id)}>
              <span>{c.name}</span>
              <button type="button" className="icon-btn direct-del" aria-label={t("common.action.delete-named", { name: c.name })} onClick={() => removeAt(i)} data-testid="direct-remove-button">
                <GlyphIcon name="close" size={20} />
              </button>
            </RowCollapse>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// live: 카카오 로그인을 다녀오는 동안 약관 동의 값을 잠깐 보관한다
const AGREE_KEY = "chagok.start.agree";
const KAKAO_START = "/api/auth/kakao/start?next=/start";
const takeAgree = (): { terms: boolean; privacy: boolean } => {
  try {
    const raw = sessionStorage.getItem(AGREE_KEY);
    sessionStorage.removeItem(AGREE_KEY);
    return raw ? (JSON.parse(raw) as { terms: boolean; privacy: boolean }) : { terms: false, privacy: false };
  } catch {
    return { terms: false, privacy: false };
  }
};
// live 에서 로그인 전에는 온보딩 데이터를 받지 못하므로 로그인 첫 화면만 그릴 최소 값을 쓴다
// 오늘은 한국 시간(UTC+9) 기준 — 주간 띠 그림 등 날짜 계산이 빈 값에서 깨지지 않게 한다
const kstToday = (): string => iso(new Date(Date.now() + 9 * 3_600_000));
const loginOnly = (step: "login" | "login-error"): Resp => ({
  step,
  category: "all",
  draft: { goal: null, start: "", end: "", subs: [], checklists: [] },
  today: kstToday(),
  daysLeft: 0,
  samples: [],
});
const LOGIN_ONLY = loginOnly("login");
const LOGIN_ONLY_ERROR = loginOnly("login-error");

export default function StartScreen() {
  const tablet = useIsTablet();
  const loc = useLocation();
  // live: 로그인을 마치고 약관 동의까지 확인된 뒤에야 온보딩 데이터를 받는다
  const [ready, setReady] = useState(!API_LIVE);
  const q = useFetch<Resp>(ready ? "/api/onboarding" : null);
  const d = q.data ?? (API_LIVE && !ready ? (loc.params.get("login") === "error" ? LOGIN_ONLY_ERROR : LOGIN_ONLY) : null);
  const [step, setStep] = useState<Step>("login");
  const [goalId, setGoalId] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>("all");
  // 「고른 목표」 이름을 누르면 그 카드의 분야 칩으로 옮겨 카드가 보이게 한다
  const [jump, setJump] = useState<{ id: string; k: number } | null>(null);
  useEffect(() => {
    if (jump) document.querySelector<HTMLElement>(`[data-goal-id="${jump.id}"]`)?.scrollIntoView({ block: "center" });
  }, [jump]);
  const [customGoal, setCustomGoal] = useState("");
  const [directGoal, setDirectGoal] = useState(false);
  // 직접 입력의 분야 — 직접 고르기 전에는 필터 칩을 따라가고(「전체」면 미선택), 직접 고른 뒤에는 필터가 덮어쓰지 않는다 (design-rules 24.3 ③)
  const [directCat, setDirectCat] = useState<GoalCategory | null>(null);
  const [catOpen, setCatOpen] = useState(false);
  const [catNote, setCatNote] = useState(false);
  const [catFlash, setCatFlash] = useState(0);
  const [period, setPeriod] = useState<Period>({ start: null, end: null });
  const [subs, setSubs] = useState<string[]>([]);
  const [customSubs, setCustomSubs] = useState<{ id: string; name: string }[]>([]);
  const [checks, setChecks] = useState<string[]>([]);
  const [customChecks, setCustomChecks] = useState<{ id: string; name: string; sub: string }[]>([]);
  const [days, setDays] = useState<Record<string, Weekday[]>>({});
  const [nextWeek, setNextWeek] = useState(true);
  // 직접 추가 칸에 적는 중인 글 — 칸마다 (A-06)
  const [typing, setTyping] = useState<Record<string, string>>({});
  // 직접 추가한 것이 어느 목표의 것인지 — 다른 목표를 고르면 비운다 (A-08)
  const owner = useRef<string | null>(null);
  const flushing = useRef(false);
  const stash = useRef(readStash()).current;
  // 소개 페이지의 시작 버튼으로 온 사람은 약관 시트를 연 채 시작한다 (A-13)
  const [terms, setTerms] = useState(() => !!stash || loc.params.get("terms") === "1");
  const [redirecting, setRedirecting] = useState(false);
  const [agree, setAgree] = useState(stash ?? { terms: false, privacy: false });
  const [busy, setBusy] = useState<"login" | "save" | null>(() => (API_LIVE && hasSession() ? "login" : null));
  const [failed, setFailed] = useState(false);
  // 단계마다 브라우저 기록 한 칸 · 고른 값은 탭이 열려 있는 동안 보관 (A-05) — ?state= 로 연 때는 쓰지 않는다
  const keep = !loc.params.has("state");
  const hist = useStepHistory<Step>({ step, setStep, keep, onPop: () => setFailed(false) });

  // live: 카카오에서 돌아왔거나 이미 로그인된 채 열었으면 로그인 직후 기록을 남기고 응답 next 대로 이동한다
  useEffect(() => {
    if (!API_LIVE || !hasSession() || loc.params.get("login") === "error") return;
    const agreed = takeFreshLogin() ? takeAgree() : stash ?? { terms: false, privacy: false };
    setBusy("login");
    send("POST", "/api/auth/kakao", agreed)
      .then((res) => {
        const next = (res as { next?: string } | null)?.next;
        setBusy(null);
        if (next === "terms") {
          setStep("login");
          setTerms(true);
        } else if (next === "today") {
          setLoggedIn(true);
          navigate("/today", { replace: true });
        } else {
          setLoggedIn(true);
          setReady(true);
        }
      })
      .catch(() => {
        setBusy(null);
        setStep("login-error");
      });
  }, []);

  useEffect(() => {
    if (!d) return;
    // 단계가 바뀌면 제목으로 초점을 옮긴다 (wk-45)
    const h = document.querySelector<HTMLElement>("main h1");
    if (h && step !== "login") {
      focusQuiet(h);
    }
  }, [d, step]);

  useEffect(() => {
    if (!d) return;
    setStep(d.step);
    const g = d.draft.goal;
    const isCustom = g?.id === "custom";
    setGoalId(g && !isCustom ? g.id : null);
    setCustomGoal(isCustom && g ? g.name : "");
    setDirectGoal(isCustom);
    setDirectCat(isCustom && g ? (g.category ?? null) : null);
    setCategory(d.category);
    setPeriod({ start: d.draft.start, end: d.draft.end });
    setSubs(d.draft.subs);
    setCustomSubs(d.draft.customSubs ?? []);
    setChecks(d.draft.checklists);
    const rec: Record<string, Weekday[]> = {};
    for (const s of d.samples) for (const sub of s.subs) for (const c of sub.checklists) rec[c.id] = c.days as Weekday[];
    setDays(rec);
    setFailed(d.step === "save-error");
    setNextWeek(true);
    setTyping({});
    owner.current = g ? g.id : null;
    // 새로고침 · 뒤로 갔다 돌아온 사람 — 보관한 값을 되살린다
    if (!keep) return;
    if (new URLSearchParams(location.search).get("reset") === "1" && !hist.current()) clearDraft();
    const saved = readDraft<Draft>();
    const at = hist.current() ?? (API_LIVE ? saved?.step : null);
    if (!saved || !at || d.step === "login-error" || (API_LIVE && !ready)) return;
    const periodOver = !!saved.period.end && saved.period.end < d.today;
    setGoalId(saved.goalId);
    setCustomGoal(saved.customGoal);
    setDirectGoal(saved.directGoal);
    setDirectCat(saved.directCat);
    setCategory(saved.category);
    setPeriod(periodOver ? { start: null, end: null } : saved.period);
    setSubs(saved.subs);
    setCustomSubs(saved.customSubs);
    setChecks(saved.checks);
    setCustomChecks(saved.customChecks);
    setDays((cur) => ({ ...cur, ...saved.days }));
    setNextWeek(saved.nextWeek);
    setTyping(saved.typing ?? {});
    owner.current = saved.owner;
    setFailed(false);
    setStep(periodOver && at !== "goal-select" ? "period" : at === "save-error" ? "summary" : (at as Step));
  }, [d]);

  useEffect(() => {
    if (!keep || step === "login" || step === "login-error") return;
    const draft: Draft = { step, goalId, customGoal, directGoal, directCat, category, period, subs, customSubs, checks, customChecks, days, nextWeek, typing, owner: owner.current };
    hist.save(draft);
  }, [step, goalId, customGoal, directGoal, directCat, category, period, subs, customSubs, checks, customChecks, days, nextWeek, typing]);

  const customCat: GoalCategory | null = directCat ?? (category !== "all" ? category : null);
  // 분야 글자가 바뀌면 이름 자리에 잠깐 강조 (300ms · 한 번)
  const prevCat = useRef<GoalCategory | null>(customCat);
  useEffect(() => {
    if (prevCat.current !== customCat) setCatFlash((v) => v + 1);
    prevCat.current = customCat;
  }, [customCat]);

  const goal: Sample | null = useMemo(() => {
    if (!d) return null;
    if (goalId) return d.samples.find((s) => s.id === goalId) ?? null;
    return customGoal.trim() ? { id: "custom", n: 2, category: customCat ?? "other", name: customGoal, subs: [] } : null;
  }, [d, goalId, customGoal, customCat]);

  if (!d && !q.error) {
    return (
      <StartFrame>
        <div className="start-loading" role="status" data-testid="loading">
          <BrandMark size={48} />
          <p>{t(`${b}.loading.loading-text`)}</p>
          <SkeletonRows label={t(`${b}.loading.loading-text`)} panels={[3]} />
        </div>
      </StartFrame>
    );
  }
  if (!d || q.error) {
    return (
      <StartFrame
        foot={
          <BrandActionButton size="large" onClick={q.reload} data-testid="retry-login-button">
            {t(`${b}.error.retry-login`)}
          </BrandActionButton>
        }
      >
        <StateArt kind="error" asset="hero-plug" title={t(`${b}.error.error-title`)} description={t(`${b}.error.error-desc`)} />
      </StartFrame>
    );
  }

  const isCustom = !goalId;
  // 직접 입력한 목표의 추천 — 분야 칩이 「전체」가 아닐 때만 그 분야 첫 예시 목표의 묶음을 보인다 (flows 4b)
  const recCat: Category = isCustom ? (customCat && customCat !== "other" ? customCat : "all") : category;
  const catSample = recCat === "all" ? undefined : d.samples.find((x) => x.category === recCat);
  const recSubs: Sub[] = isCustom ? (catSample?.subs ?? []) : (goal?.subs ?? []);
  const chosenSubs: Sub[] = [...recSubs.filter((s) => subs.includes(s.id)), ...customSubs.map((c) => ({ id: c.id, name: c.name, checklists: [] }))];
  // 체크리스트는 세부목표별 묶음으로 고른다 (wk-09) — 묶음 순서는 4단계에서 고른 세부목표 순서와 같다
  const groups = chosenSubs.map((sg) => {
    const recs = sg.checklists.map((c) => ({ ...c, sub: sg.id }));
    const picked: Check[] = [...recs.filter((c) => checks.includes(c.id)), ...customChecks.filter((c) => c.sub === sg.id).map((c) => ({ ...c, days: [] as string[] }))];
    return { sub: sg, recs, picked };
  });
  const allChecks: Check[] = groups.flatMap((g) => g.picked);
  const week = weekDates(d.today);
  const lateOnly = d.daysLeft <= 2;
  // 첫 배치 — 요일 단계 · 요약 · 저장 · 버튼이 모두 이 한 값을 쓴다 (A-01 · A-02)
  const nextFirst = nextWeekStart(weekStart(d.today));
  const canChoose = lateOnly && canChooseStartWeek(d.today, period.start, period.end, nextFirst);
  const useNext = canChoose && nextWeek;
  const allowed = allowedDays(d.today, period.start, period.end);
  const order = weekdayOrder();
  /** 저장되고 요약에 보이는 요일 — 고른 요일 가운데 기간에 오는 것 (A-03 · A-11) */
  const daysOf = (c: Check): Weekday[] => order.filter((w) => (days[c.id] ?? []).includes(w) && allowed.has(w));
  const missing = allChecks.filter((c) => daysOf(c).length === 0);
  const placeFrom = useNext ? nextFirst : placeBase(d.today, period.start);
  const firstDate = firstPlacement({ today: d.today, start: period.start, end: period.end, nextWeekFirst: useNext ? nextFirst : null, days: allChecks.flatMap(daysOf) });
  const n = NUM[step] ?? 1;
  const progress = (k: string) => t(`${b}.${k}.progress`, { n });
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const go = (next: Step) => setStep(next);
  /** 직접 추가 칸에 남은 글을 먼저 추가하고 넘어간다 (A-06) — 추가된 줄이 보인 뒤 다음 단계 */
  const flushThen = (keys: string[], add: (items: { key: string; item: { id: string; name: string } }[]) => void, next: Step) => {
    if (flushing.current) return;
    const items = keys.filter((k) => typing[k]?.trim()).map((k) => ({ key: k, item: directItem(typing[k]) }));
    if (!items.length) {
      go(next);
      return;
    }
    add(items);
    setTyping({});
    flushing.current = true;
    window.setTimeout(() => {
      flushing.current = false;
      go(next);
    }, tokenMs("d6"));
  };
  const setTyped = (k: string) => (v: string) => setTyping((cur) => ({ ...cur, [k]: v }));
  const back: Partial<Record<Step, Step>> = { period: "goal-select", "sub-goals": "period", "sub-goals-custom": "period", checklists: isCustom ? "sub-goals-custom" : "sub-goals", "checklists-custom": "sub-goals-custom", "week-days": isCustom ? "checklists-custom" : "checklists", "week-days-late": isCustom ? "checklists-custom" : "checklists", summary: lateOnly ? "week-days-late" : "week-days", "save-error": lateOnly ? "week-days-late" : "week-days" };

  const complete = () => {
    // 브라우저 앞으로 등으로 덜 채운 채 요약에 닿았으면 고칠 단계로 데려간다
    if (!period.start || !period.end) return setStep("period");
    if (missing.length) return setStep(lateOnly ? "week-days-late" : "week-days");
    setBusy("save");
    setFailed(false);
    send("POST", "/api/onboarding/complete", {
      goal: { name: goal?.name ?? "", n: goal?.n ?? 2, category: goal?.category ?? "other", sampleId: goalId ?? undefined },
      period,
      subs: chosenSubs.map((s) => ({ id: s.id, name: s.name })),
      checklists: allChecks.map((c) => ({ id: c.id, name: c.name, sub: c.sub, days: daysOf(c) })),
      firstDate,
    })
      .then(() => hist.finish(() => navigate("/today", { replace: true })))
      .catch((e) => {
        void (e instanceof ApiError);
        setBusy(null);
        setFailed(true);
        setStep("save-error");
      });
  };
  const login = () => {
    // live: 아직 로그인 전이면 동의 값을 보관하고 카카오 로그인으로 보낸다
    if (API_LIVE && !hasSession()) {
      try {
        sessionStorage.setItem(AGREE_KEY, JSON.stringify(agree));
      } catch {
        /* 보관 못 해도 로그인은 진행 */
      }
      // 시트를 닫으면 기록 되감기(history.back)가 이동을 취소하므로 시트는 연 채로 이동한다
      setRedirecting(true);
      location.assign(KAKAO_START);
      return;
    }
    setTerms(false);
    setBusy("login");
    send("POST", "/api/auth/kakao", API_LIVE ? { terms: agree.terms, privacy: agree.privacy } : undefined)
      .then((res) => {
        const next = (res as { next?: string } | null)?.next;
        setBusy(null);
        if (API_LIVE && next === "terms") {
          setStep("login");
          setTerms(true);
        } else if (API_LIVE && next === "today") {
          setLoggedIn(true);
          navigate("/today", { replace: true });
        } else {
          setLoggedIn(true);
          if (API_LIVE) setReady(true);
          else {
            if (keep) clearDraft();
            setStep("goal-select");
          }
        }
      })
      .catch(() => {
        setBusy(null);
        setStep("login-error");
      });
  };

  // ── 로그인 (첫 화면) ──
  if (step === "login" && !(API_LIVE && busy === "login")) {
    const allOn = agree.terms && agree.privacy;
    return (
      <StartFrame
        className="start-default"
        lead="brand"
        foot={
          <>
            <KakaoLoginButton label={t(`${b}.default.kakao-login-button`)} onClick={() => setTerms(true)} data-testid="kakao-login-button" disabled={busy === "login"} />
            <p className="sd-terms">{t(`${b}.default.terms-notice`)}</p>
          </>
        }
      >
        <div className="sd">
          <div className="sd-top">
            <div className="sd-brand">
              <BrandMark size={tablet ? 40 : 32} />
              <b>{t(`${b}.default.brand-name`)}</b>
            </div>
            <h1 className="sd-promise">{t(`${b}.default.brand-promise`)}</h1>
            <p className="sd-sub">{t(`${b}.default.brand-sub`)}</p>
          </div>
          <div className="sd-mid">
            <SplitToWeekArt />
            <p className="sd-eta">
              <GlyphIcon name="clock" size={20} />
              <span>{t(`${b}.default.eta`)}</span>
            </p>
          </div>
        </div>
        <Sheet
          open={terms}
          onOpenChange={setTerms}
          testid="terms-sheet"
          title={t(`${b}.default.terms-sheet.title`)}
          footer={
            <>
              {!allOn ? <p className="reason" data-testid="disabled-reason">{t(`${b}.default.terms-sheet.terms-agree-reason`)}</p> : null}
              <BrandActionButton size="large" disabled={!allOn} loading={busy === "login" || redirecting} onClick={login} data-testid="terms-agree-button">
                {t(`${b}.default.terms-sheet.terms-agree-button`)}
              </BrandActionButton>
            </>
          }
        >
          <div className="agree">
            <Checkbox.Root checked={allOn} onCheckedChange={(v) => setAgree({ terms: v, privacy: v })} className="agree-all tap-row">
              <Checkbox.HiddenInput data-testid="agree-all" />
              <Checkbox.Control><Checkbox.Indicator checked={checkIcon} /></Checkbox.Control>
              <Checkbox.Label>{t(`${b}.default.terms-sheet.agree-all`)}</Checkbox.Label>
            </Checkbox.Root>
            <div className="agree-line">
              <Checkbox.Root className="tap-row" checked={agree.terms} onCheckedChange={(v) => setAgree((a) => ({ ...a, terms: v }))}>
                <Checkbox.HiddenInput data-testid="agree-terms" />
                <Checkbox.Control><Checkbox.Indicator checked={checkIcon} /></Checkbox.Control>
                <Checkbox.Label>{t(`${b}.default.terms-sheet.terms-required`)}</Checkbox.Label>
              </Checkbox.Root>
              <Link to="/terms" className="agree-view" onClick={() => sessionStorage.setItem(STASH, JSON.stringify(agree))}>{t(`${b}.default.terms-sheet.view-terms`)}</Link>
            </div>
            <div className="agree-line">
              <Checkbox.Root className="tap-row" checked={agree.privacy} onCheckedChange={(v) => setAgree((a) => ({ ...a, privacy: v }))}>
                <Checkbox.HiddenInput data-testid="agree-privacy" />
                <Checkbox.Control><Checkbox.Indicator checked={checkIcon} /></Checkbox.Control>
                <Checkbox.Label>{t(`${b}.default.terms-sheet.privacy-required`)}</Checkbox.Label>
              </Checkbox.Root>
              <Link to="/terms?doc=privacy" className="agree-view" onClick={() => sessionStorage.setItem(STASH, JSON.stringify(agree))}>{t(`${b}.default.terms-sheet.view-terms`)}</Link>
            </div>
          </div>
        </Sheet>
      </StartFrame>
    );
  }
  if (step === "login-error")
    return (
      <StartFrame
        foot={
          <BrandActionButton size="large" onClick={login} data-testid="retry-login-button">
            {t(`${b}.error.retry-login`)}
          </BrandActionButton>
        }
      >
        <StateArt kind="error" asset="hero-plug" title={t(`${b}.error.error-title`)} description={t(`${b}.error.error-desc`)} />
      </StartFrame>
    );
  if (busy === "save" || busy === "login")
    return (
      <StartFrame head={<StepProgress step={busy === "save" ? 6 : 1} label={t(`${b}.summary.progress`, { n: busy === "save" ? 6 : 1 })} />}>
        <div className="start-loading" role="status" data-testid="loading">
          <BrandMark size={48} />
          <p>{t(busy === "save" ? `${b}.loading.saving-text` : `${b}.loading.loading-text`)}</p>
          <SkeletonRows label={t(`${b}.loading.saving-text`)} panels={[3]} />
        </div>
      </StartFrame>
    );

  // ── 온보딩 공통 틀 ──
  const sk = step === "save-error" ? "save-error" : step;
  // 「지금까지 고른 것」 — tablet 전용(mobile 은 CSS 로 숨김) · 그 단계 앞에서 정해진 것만 (design-rules 18.4a). 키는 '라벨 · 값' 한 줄이라 첫 가운뎃점 앞뒤로 나눈다
  const pickedRows: [string, string][] = (() => {
    const lines: string[] = [];
    const after = (list: Step[]) => list.includes(step);
    if (after(["period", "sub-goals", "sub-goals-custom", "checklists", "checklists-custom", "week-days", "week-days-late"]) && goal?.name) lines.push(t("common.start-stage.picked.goal", { goal: goal.name }));
    if (after(["sub-goals", "sub-goals-custom", "checklists", "checklists-custom", "week-days", "week-days-late"]) && period.start && period.end) lines.push(t("common.start-stage.picked.period", { period: rangeLabel(period.start, period.end) }));
    if (after(["checklists", "checklists-custom", "week-days", "week-days-late"]) && chosenSubs.length) lines.push(t("common.start-stage.picked.sub-goals", { n: chosenSubs.length }));
    if (after(["week-days", "week-days-late"]) && allChecks.length) lines.push(t("common.start-stage.picked.checklists", { n: allChecks.length }));
    return lines.map((l) => {
      const i = l.indexOf(" \u00b7 ");
      return (i < 0 ? ["", l] : [l.slice(0, i), l.slice(i + 3)]) as [string, string];
    });
  })();
  const frame = (opts: { title?: string; titleArt?: React.ReactNode; hint?: string; body: React.ReactNode; cta: React.ReactNode; note?: React.ReactNode; facts?: React.ReactNode; className?: string }) => (
    <StartFrame
      className={opts.className}
      head={
        <>
          {back[step] ? <BackButton label={t(`${b}.${sk}.back`)} onClick={() => hist.back(back[step]!)} /> : null}
          <StepProgress step={n} label={progress(sk)} />
        </>
      }
      foot={opts.cta}
    >
      <StepSlide step={step}>
        {opts.title ? (
          <header className="start-head">
            {opts.titleArt ? (
              <div className="start-title-row">
                <h1 className="h1">{opts.title}</h1>
                {opts.titleArt}
              </div>
            ) : (
              <h1 className="h1">{opts.title}</h1>
            )}
            {opts.hint ? <p className="sec-sub">{opts.hint}</p> : null}
          </header>
        ) : null}
        {opts.note}
        <div className="start-body">{opts.body}</div>
        {opts.facts}
      </StepSlide>
      {pickedRows.length ? (
        <section className="picked-summary" data-testid="picked-summary">
          <p className="ps-title">{t("common.start-stage.picked.title")}</p>
          <dl className="ps-list">
            {pickedRows.map(([label, value]) => (
              <div key={label} className="ps-row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </StartFrame>
  );
  const next = (label: string, onClick: () => void, disabled = false, testid = "next-button", reason?: string) => (
    <>
      {/* 이유 줄 자리는 늘 비워 둔다 — 버튼이 켜지기 전후 같은 자리 (26.7) */}
      <p className="reason reason-slot" data-testid={reason ? "disabled-reason" : undefined} aria-live="polite">{reason}</p>
      <BrandActionButton size="large" disabled={disabled} onClick={onClick} data-testid={testid}>
        {label}
      </BrandActionButton>
    </>
  );
  const pick = (id: string, name: string, on: boolean, onClick: () => void, n2: GoalN = 1) => (
    <button key={id} type="button" role="checkbox" aria-checked={on} className={`pick g-${n2}`} data-on={on} onClick={onClick} data-testid="pick-option">
      <span className="pick-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.4 12.6l3.8 3.8 7.4-8.4" /></svg></span>
      <span className="pick-name">{name}</span>
    </button>
  );
  const directRow = (k: string, list: { id: string; name: string }[], setList: (v: { id: string; name: string }[]) => void, open: boolean) => <DirectRow keyBase={`${b}.${k}`} list={list} onChange={setList} open={open} text={typing.sub ?? ""} onText={setTyped("sub")} />;

  // ── 단계 ──
  if (step === "goal-select") {
    const shown = category === "all" ? d.samples : d.samples.filter((x) => x.category === category);
    const chosenName = goal?.name ?? "";
    const mark = "\u2063";
    const [linePre, linePost = ""] = t(`${b}.goal-select.selected-goal-line`, { name: mark }).split(mark);
    const pickSample = (s: Sample) => {
      const first = s.subs.slice(0, 3);
      setGoalId(s.id);
      setDirectGoal(false);
      setCustomGoal("");
      setSubs(first.map((x) => x.id));
      setChecks(first.flatMap((x) => x.checklists.slice(0, 2).map((c) => c.id)));
    };
    const goToChosen = () => {
      if (directGoal && !goalId) {
        document.querySelector<HTMLInputElement>('[data-testid="direct-goal-field"]')?.focus();
        return;
      }
      const s = d.samples.find((x) => x.id === goalId);
      if (!s) return;
      if (category !== "all" && category !== s.category) setCategory(asFilter(s.category));
      setJump({ id: s.id, k: Date.now() });
    };
    // 고른 목표가 지금 칩 분야 밖에 있으면 격자 아래에서 알리고 그 분야로 가는 길을 준다 (design-rules 18.6 · rv-67)
    const elsewhere = !!goalId && !!goal && category !== "all" && goal.category !== category;
    const elseCat = elsewhere && goal ? t(`${b}.goal-select.category.${goal.category}`) : "";
    const elseGoal = goal?.name ?? "";
    const [elsePre, elsePost = ""] = t(`${b}.goal-select-filtered.selected-elsewhere`, { goal: mark, category: elseCat }).split(mark);
    const goToCategory = () => {
      if (!goal) return;
      const target = goal.category;
      setCategory(asFilter(target));
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-testid="goal-category-chip-${target}"]`)?.scrollIntoView({ block: "nearest", inline: "center" }));
    };
    const k = `${b}.goal-select-direct`;
    const catName = customCat ? t(`common.category.${customCat}`) : "";
    const pickCat = (c: GoalCategory) => {
      setDirectCat(c);
      setCatNote(false);
      setCatOpen(false);
    };
    const categoryRow = (
      <Menu.Root open={catOpen} onOpenChange={(o) => { setCatOpen(o); if (!o) setCatNote(false); }} placement="bottom-end" gutter={4} overflowPadding={16}>
        <div className="gs-cat" data-testid="goal-category-field" aria-live="polite" data-empty={customCat ? undefined : ""}>
          {customCat ? (
            <>
              <GlyphIcon name={iconFor({ category: customCat })} size={20} />
              <span className="gs-cat-text">
                <span className="gs-cat-label">{t(`${k}.category-field`, { category: "\u2063" }).split("\u2063")[0]}</span>
                <b key={catFlash} className="gs-cat-name" data-flash={catFlash > 0 ? "" : undefined}>{catName}</b>
              </span>
              <Menu.Trigger asChild>
                <ActionButton variant="ghost" size="small" className="gs-cat-change touch-44" aria-label={t(`${k}.category-field-aria`, { category: catName })} data-testid="goal-category-change-button">
                  {t(`${k}.category-change-button`)}
                </ActionButton>
              </Menu.Trigger>
            </>
          ) : (
            <Menu.Trigger className="gs-cat-pick" aria-label={t(`${k}.category-pick-button`)} data-testid="goal-category-change-button">
              <i className="gs-cat-hole" aria-hidden="true" />
              <span className="gs-cat-label">{t(`${k}.category-pick-button`)}</span>
              <span className="gs-cat-act" aria-hidden="true">
                {t(`${k}.category-pick-action`)}
                <GlyphIcon name="next" size={16} />
              </span>
            </Menu.Trigger>
          )}
        </div>
        <Menu.Positioner>
          <Menu.Content className="gs-cat-pop" data-testid="goal-category-picker" aria-label={t(`${k}.category-picker-aria`)}>
            <Menu.Group>
              {catNote ? (
                <Menu.GroupLabel className="gs-cat-note" data-testid="goal-category-required-note">
                  <GlyphIcon name="warn" size={16} />
                  <span>{t(`${k}.category-required-note`)}</span>
                </Menu.GroupLabel>
              ) : null}
              {GOAL_CATEGORIES.map((c) => (
                <Menu.Item key={c} onClick={() => pickCat(c)} className="gs-cat-item" data-selected={customCat === c ? "" : undefined} data-testid={`goal-category-option-${c}`}>
                  <GlyphIcon name={iconFor({ category: c })} size={20} />
                  <Menu.ItemLabel>{t(`common.category.${c}`)}</Menu.ItemLabel>
                  {customCat === c ? <span className="gs-cat-check" aria-hidden="true" /> : null}
                </Menu.Item>
              ))}
            </Menu.Group>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
    );
    return frame({
      className: "start-goal",
      title: t(`${b}.goal-select.step-title`),
      body: (
        <>
          <div className="gs-chips" role="group" aria-label={t(`${b}.goal-select.category-aria`)} data-testid="goal-category-chips">
            {CATEGORIES.map((c) => (
              <span key={c} className="gs-chip">
                <ControlChip
                  size="medium"
                  aria-pressed={category === c}
                  data-checked={category === c ? "" : undefined}
                  data-testid={`goal-category-chip-${c}`}
                  onClick={(e) => {
                    setCategory(c);
                    e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                  }}
                >
                  {t(`${b}.goal-select.category.${c}`)}
                </ControlChip>
              </span>
            ))}
          </div>
          <RadioGroupField.Root className="gs-radios" name="sample-goal" aria-label={t(`${b}.goal-select.step-title`)} value={goalId ?? ""} onValueChange={(v) => { const s = d.samples.find((x) => x.id === v); if (s) pickSample(s); }}>
            <RadioSelectBox.Group columns={2} className="gs-grid">
              {shown.map((s) => (
                <RadioSelectBox.Item key={s.id} value={s.id} className={`gs-card g-${s.n}`} data-goal-id={s.id} data-testid="goal-option">
                  <RadioSelectBox.HiddenInput />
                  <span className="gs-card-in">
                    <GlyphIcon name={iconFor({ sampleId: s.id, category: s.category })} size={40} badge goal={s.n} />
                    <span className="gs-card-name">{s.name}</span>
                    <span className="gs-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.2 8.3l2.5 2.5 5-5.4" /></svg></span>
                  </span>
                </RadioSelectBox.Item>
              ))}
            </RadioSelectBox.Group>
          </RadioGroupField.Root>
          {elsewhere ? (
            <div className="gs-elsewhere">
              <p className="gs-elsewhere-note" data-testid="selected-elsewhere-note">
                {elsePre}
                <b>{elseGoal}</b>
                {elsePost}
              </p>
              <ActionButton variant="ghost" size="small" className="gs-elsewhere-go" data-testid="go-to-category-button" onClick={goToCategory}>
                {t(`${b}.goal-select-filtered.go-to-category`, { category: elseCat })}
                <GlyphIcon name="next" size={16} className="gs-chev" />
              </ActionButton>
            </div>
          ) : null}
        </>
      ),
      cta: (
        <>
          {directGoal ? (
            <>
              <TextInput placeholder={t(`${b}.goal-select.direct-goal-placeholder`)} value={customGoal} onChange={(v) => { setCustomGoal(v); setGoalId(null); }} testid="direct-goal-field" autoFocus />
              {categoryRow}
            </>
          ) : (
            <button type="button" className="gs-direct" onClick={() => { setDirectGoal(true); setGoalId(null); }} data-testid="direct-goal-input">
              {t(`${b}.goal-select.direct-goal-input`)}
            </button>
          )}
          <p className="gs-line" data-testid="selected-goal-line">
            {chosenName ? (
              <>
                <span className="gs-line-pre">{linePre}</span>
                <button type="button" className="gs-line-name" aria-label={t(`${b}.goal-select.${goalId ? "selected-goal-aria" : "selected-goal-aria-direct"}`, { name: chosenName })} onClick={goToChosen}>
                  <b>{chosenName}</b>
                  <GlyphIcon name="next" size={16} className="gs-chev" />
                </button>
                {linePost ? <span className="gs-line-pre">{linePost}</span> : null}
              </>
            ) : (
              <span>{t(`${b}.goal-select.selected-goal-none`)}</span>
            )}
          </p>
          <BrandActionButton
            size="large"
            disabled={!goal}
            onClick={() => {
              // 분야를 안 고르고 [다음] — 막지 않고 선택 창을 열어 한 줄 안내를 보인다 (design-rules 24.3 ④)
              if (goal && !goalId && !customCat) {
                setCatNote(true);
                setCatOpen(true);
                shake(document.querySelector<HTMLElement>('[data-testid="goal-category-field"]'));
                return;
              }
              // 다른 목표를 골랐으면 앞 목표에 직접 적은 것을 비운다 (A-08)
              const key = goalId ?? "custom";
              if (owner.current !== key) {
                if (owner.current !== null) {
                  setCustomSubs([]);
                  setCustomChecks([]);
                  setTyping({});
                  if (key === "custom") {
                    setSubs([]);
                    setChecks([]);
                  }
                }
                owner.current = key;
              }
              go("period");
            }}
            data-testid="next-button"
          >
            {t(`${b}.goal-select.confirm`)}
          </BrandActionButton>
        </>
      ),
    });
  }
  if (step === "period") {
    // 기간 한 줄 설명 — 기간 칸에서 이미 계산되는 값(일수 · 주 수)만 보인다. tablet 전용(mobile 은 CSS 로 숨김) · 기간이 비면 그리지 않는다 (design-rules 18.4b)
    const totalDays = period.start && period.end ? Math.round((parse(period.end).getTime() - parse(period.start).getTime()) / 86400000) + 1 : 0;
    const facts = totalDays > 0 ? (
      <p className="period-facts" data-testid="period-facts">{t(`${b}.period.facts.summary`, { weeks: Math.ceil(totalDays / 7) })}</p>
    ) : null;
    return frame({
      facts,
      title: t(`${b}.period.step-title`),
      hint: t(`${b}.period.step-hint`),
      body: (
        <PeriodField
          label={t(`${b}.period.period-field`)}
          placeholder={t(`${b}.period.period-placeholder`)}
          period={period}
          onChange={setPeriod}
          keys={{ title: t(`${b}.period.period-calendar.title`), start: t(`${b}.period.period-calendar.start`), end: t(`${b}.period.period-calendar.end`), done: t(`${b}.period.period-calendar.done`) }}
          fieldTestid="period-field"
          futureOnly
        />
      ),
      cta: next(t(`${b}.period.confirm`), () => go(isCustom ? "sub-goals-custom" : "sub-goals"), !(period.start && period.end), "next-button", period.start && period.end ? undefined : t(`${b}.period.confirm-reason`)),
    });
  }
  if (step === "sub-goals" || step === "sub-goals-custom") {
    const custom = step === "sub-goals-custom";
    const count = subs.filter((id) => recSubs.some((s) => s.id === id)).length + customSubs.length + (typing.sub?.trim() ? 1 : 0);
    return frame({
      title: t(`${b}.${step}.step-title`),
      hint: t(`${b}.${step}.${custom && !recSubs.length ? "step-hint-plain" : "step-hint"}`),
      body: (
        <>
          {custom ? directRow(step, customSubs, setCustomSubs, true) : null}
          {custom && recSubs.length ? <h2 className="sec-title">{t(`${b}.sub-goals-custom.similar-title-category`, { category: t(`${b}.goal-select.category.${recCat}`) })}</h2> : null}
          <div className="picks">{recSubs.map((s) => pick(s.id, s.name, subs.includes(s.id), () => setSubs(toggle(subs, s.id)), (goal?.n ?? 2) as GoalN))}</div>
          {custom ? null : directRow(step, customSubs, setCustomSubs, false)}
        </>
      ),
      cta: next(t(`${b}.${step}.confirm-sub-goals`, { n: count }), () => flushThen(["sub"], (items) => setCustomSubs((cur) => [...cur, ...items.map((x) => x.item)]), custom ? "checklists-custom" : "checklists"), count === 0, "confirm-sub-goals-button", count === 0 ? t(`${b}.${step}.confirm-reason`) : undefined),
    });
  }
  if (step === "checklists" || step === "checklists-custom") {
    const custom = step === "checklists-custom";
    const typedKeys = chosenSubs.map((s) => s.id).filter((id) => typing[id]?.trim());
    const count = allChecks.length + typedKeys.length;
    const goalN = (goal?.n ?? 2) as GoalN;
    return frame({
      title: t(`${b}.${step}.step-title`),
      hint: t(`${b}.${step}.step-hint`),
      body: (
        <div className="check-groups">
          {groups.map((gr) => {
            const mine = customChecks.filter((c) => c.sub === gr.sub.id);
            const direct = (
              <DirectRow
                key="direct"
                keyBase={`${b}.${step}`}
                list={mine}
                onChange={(v) => setCustomChecks((cur) => [...cur.filter((c) => c.sub !== gr.sub.id), ...v.map((c) => ({ ...c, sub: gr.sub.id }))])}
                open={custom}
                text={typing[gr.sub.id] ?? ""}
                onText={setTyped(gr.sub.id)}
              />
            );
            return (
              <section key={gr.sub.id} className="check-group" aria-label={t(`${b}.${step}.group-count-aria`, { name: gr.sub.name, n: gr.picked.length })}>
                <div className="check-group-head">
                  <h2 className="sec-title">{gr.sub.name}</h2>
                  <span className="check-group-count">{t(`${b}.${step}.group-count`, { n: gr.picked.length })}</span>
                </div>
                {custom ? direct : null}
                {gr.recs.length ? <div className="picks">{gr.recs.map((c) => pick(c.id, c.name, checks.includes(c.id), () => setChecks(toggle(checks, c.id)), goalN))}</div> : null}
                {/* 여기서 하나는 골라야 하는 동안에는 「나중에」 안내를 내지 않는다 (A-10) */}
                {gr.picked.length === 0 && count > 0 ? <p className="check-group-empty">{t(`${b}.${step}.group-empty`)}</p> : null}
                {custom ? null : direct}
              </section>
            );
          })}
        </div>
      ),
      cta: next(t(`${b}.${step}.confirm-checklists`, { n: count }), () => flushThen(typedKeys, (items) => setCustomChecks((cur) => [...cur, ...items.map((x) => ({ ...x.item, sub: x.key }))]), lateOnly ? "week-days-late" : "week-days"), count === 0, "confirm-checklists-button", count === 0 ? t(`${b}.${step}.confirm-reason`) : undefined),
    });
  }
  if (step === "week-days" || step === "week-days-late") {
    const late = step === "week-days-late";
    // 요일 칸은 「매주 반복할 요일」이다 — 이번 주에 이미 지났거나 시작 전인 날도 고를 수 있고 점선으로만 알린다 (A-03 · A-04)
    const thisWeekFrom = weekStart(placeFrom) === weekStart(d.today) ? placeFrom : null;
    const dateOf = (w: Weekday) => week.find((x) => weekdayOf(x) === w);
    const isLater = (w: Weekday) => {
      const date = dateOf(w);
      return !!thisWeekFrom && !!date && date < thisWeekFrom;
    };
    const stripWeek = weekDates(firstDate);
    const strip: StripDay[] = stripWeek.map((date) => {
      const w = weekdayOf(date);
      const cells = date >= placeFrom && (!period.end || date <= period.end) ? allChecks.filter((c) => daysOf(c).includes(w)).map(() => ({ goal: goal?.n ?? 2, state: "planned" as const })) : [];
      return { date, weekday: w, planned: cells.length, done: 0, cells };
    });
    const recommended = allChecks.some((c) => c.days.length > 0);
    const chosenNone = allChecks.filter((c) => (days[c.id] ?? []).length > 0).length === 0;
    const hintKey = !recommended && (chosenNone || customChecks.length === allChecks.length) ? "step-hint-none" : customChecks.length ? "step-hint-custom" : "step-hint";
    const outside = order.some((w) => !allowed.has(w));
    // [다음]은 막지 않는다 — 빈 줄이 있으면 첫 빈 줄로 데려간다 (A-04)
    const toMissing = () => {
      const row = document.querySelector<HTMLElement>(`[data-day-row="${missing[0].id}"]`);
      if (!row) return;
      row.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
      row.querySelector<HTMLElement>(".chip-day:not(:disabled)")?.focus({ preventScroll: true });
      shake(row.querySelector<HTMLElement>(".chips"));
    };
    return frame({
      title: t(`${b}.${step}.step-title`),
      hint: t(`${b}.${step}.${hintKey}`),
      note: late && canChoose ? (
        <div className="late">
          <p className="late-note">{t(`${b}.week-days-late.late-notice`, { n: d.daysLeft })}</p>
          <div className="week-options" role="radiogroup">
            <button type="button" role="radio" aria-checked={nextWeek} className="week-opt" onClick={() => setNextWeek(true)} data-testid="start-next-week">{t(`${b}.week-days-late.start-next-week`)}</button>
            <button type="button" role="radio" aria-checked={!nextWeek} className="week-opt" onClick={() => setNextWeek(false)} data-testid="start-this-week">{t(`${b}.week-days-late.start-this-week`)}</button>
          </div>
        </div>
      ) : null,
      body: (
        <>
          {order.some((w) => allowed.has(w) && isLater(w)) || outside ? (
            <div className="day-notes">
              {order.some((w) => allowed.has(w) && isLater(w)) ? (
                <p className="past-note" data-testid="past-day-note">
                  <i className="past-swatch" aria-hidden="true" />
                  {t(`${b}.${step}.day-chip-past-reason`)}
                </p>
              ) : null}
              {outside ? (
                <p className="past-note" data-testid="outside-day-note">
                  <i className="past-swatch out-swatch" aria-hidden="true" />
                  {t(`${b}.${step}.day-chip-outside-reason`)}
                </p>
              ) : null}
            </div>
          ) : null}
          {groups.filter((gr) => gr.picked.length > 0).map((gr) => (
          <section key={gr.sub.id} className="day-group" aria-label={gr.sub.name}>
          <h2 className="day-band">{gr.sub.name}</h2>
          <ul className="day-rows">
            {gr.picked.map((c) => (
              <li key={c.id} className="day-row" data-day-row={c.id}>
                <strong>{c.name}</strong>
                <div className="chips chips-sm" role="group" aria-label={c.name}>
                  {order.map((w) => {
                    const out = !allowed.has(w);
                    const next2 = !out && isLater(w);
                    return (
                      <button
                        key={w}
                        type="button"
                        className="chip-day"
                        data-past={next2 || undefined}
                        data-outside={out || undefined}
                        aria-pressed={!out && (days[c.id] ?? []).includes(w)}
                        disabled={out}
                        aria-label={out ? t(`${b}.${step}.day-chip-outside-aria`, { weekday: weekdayShort(w) }) : next2 ? t(`${b}.${step}.day-chip-past-aria`, { weekday: weekdayShort(w) }) : undefined}
                        data-testid={out ? undefined : "week-day-chip"}
                        onClick={() => setDays((cur) => ({ ...cur, [c.id]: toggle(cur[c.id] ?? [], w) }))}
                      >
                        <b>{weekdayShort(w)}</b>
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
          </section>
          ))}
          {!late ? (
            <div className="mini">
              <h2 className="mini-title">{weekStart(firstDate) === weekStart(d.today) ? t(`${b}.week-days.week-strip-mini`) : weekLabel(weekStart(firstDate), d.today)}</h2>
              <div className="mini-face"><WeekStrip days={strip} today={d.today} size="s" /></div>
            </div>
          ) : null}
        </>
      ),
      cta: next(t(`${b}.${step}.confirm`), () => (missing.length ? toMissing() : go("summary")), false, "next-button", missing.length ? t(`${b}.${step}.confirm-reason-missing`, { n: missing.length }) : undefined),
    });
  }
  // summary · save-error
  const k = step === "save-error" || failed ? "save-error" : "summary";
  const title = k === "save-error" ? t(`${b}.save-error.summary-title`) : t(`${b}.summary.summary-title`);
  return frame({
    title,
    titleArt: failed ? undefined : <StateArt kind="hero" asset="hero-sprout" alt={t(`${b}.summary.complete-art-alt`)} className="start-art" />,
    body: (
      <>
        {failed ? (
          <p className="wd-error" role="alert" data-testid="save-error-banner">
            <GlyphIcon name="warn" size={24} />
            {t(`${b}.save-error.save-error-banner`)}
          </p>
        ) : null}
        <dl className={failed ? "sum-list sum-list-fail" : "sum-list"} data-testid="summary-panel">
          <div><dt>{t(`${b}.summary.summary-goal`)}</dt><dd className="sum-goal">{goal?.name}</dd></div>
          <div><dt>{t(`${b}.summary.summary-period`)}</dt><dd className="num">{period.start && period.end ? rangeLabel(period.start, period.end) : ""}</dd></div>
          <div className="sum-plan">
            <dt>{t(`${b}.summary.summary-sub-goals`)}</dt>
            <dd>
              {groups.map((gr) => (
                <div key={gr.sub.id} className="sum-group">
                  <p className="sum-sub-name">{gr.sub.name}</p>
                  {gr.picked.length ? (
                    <div className="sum-checks">
                      {gr.picked.map((c) => (
                        <span key={c.id} className="sum-check">
                          <span className="sum-check-name">{c.name}</span>
                          <DayTagList>
                            {daysOf(c).map((w) => (
                              <DayTag key={w}>{weekdayShort(w)}</DayTag>
                            ))}
                          </DayTagList>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </dd>
          </div>
        </dl>
        <p className="first-note">{t(`${b}.summary.summary-first-placement`, { date: dateLong(firstDate) })}</p>
      </>
    ),
    cta: failed ? (
      <BrandActionButton size="large" onClick={complete} data-testid="retry-save-button">
        {t(`${b}.save-error.retry-save`)}
      </BrandActionButton>
    ) : (
      <BrandActionButton size="large" onClick={complete} data-testid="start-today-button">
        {t(`${b}.summary.${firstDate === d.today ? "start-today" : "start-later"}`)}
      </BrandActionButton>
    ),
  });
}
