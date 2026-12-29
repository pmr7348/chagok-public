import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionButton } from "@seed-design/react";
import { send, useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { fmtTime } from "../../lib/timeFormat.ts";
import { percent, rateAriaText, rateText, type Rate } from "../../lib/rate.ts";
import { TODAY, dateLong, dateShort, nextWeekStart, weekDates, prevWeekStart, weekLabel, weekRangeText, weekStart, weekdayChar, weekdayOf, type Weekday } from "../../lib/dates.ts";
import { focusHeadingSoon, focusQuiet } from "../../lib/focus.ts";
import { navigate, useLocation } from "../../lib/router.tsx";
import { AppShell, ErrorState, SkeletonRows, SkeletonScreen } from "../../lib/shell.tsx";
import { Sheet } from "../../lib/sheet.tsx";
import { reducedMotion, tokenMs } from "../../lib/motion.ts";
import { useIsTablet } from "../../lib/useIsTablet.ts";
import { SproutGrowth } from "../../components/custom/SproutGrowth/index.tsx";
import { useToast } from "../../lib/toast.tsx";
import { AchievementMeter } from "../../components/custom/AchievementMeter/index.tsx";
import { BrandActionButton } from "../../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../../components/custom/GlyphIcon/index.tsx";
import { MissedSummaryRow } from "../../components/custom/MissedSummaryRow/index.tsx";
import { GoalCheck } from "../../components/custom/GoalCheck/index.tsx";
import { HeroImage, StateArt } from "../../components/custom/StateArt/index.tsx";
import { SurfacePanel } from "../../components/custom/SurfacePanel/index.tsx";
import { WeekStrip, type StripDay } from "../../components/custom/WeekStrip/index.tsx";
import { RowCollapse } from "../../components/custom/RowCollapse/index.tsx";
import { flyCell } from "../../components/custom/FlipFly/index.tsx";
import type { GoalN } from "../../lib/goalColor.ts";
import { iconFor, type Category } from "../../lib/goalIcon.ts";

type Item = { id: string; item: string; goalId: string; name: string; n: number; category?: Category; sampleId?: string | null; time: string | null; done: boolean };
type Missed = { id: string; item: string; goalId: string; name: string; n: number; category?: Category; sampleId?: string | null; date: string; time: string | null; from?: string; to?: string };
type GoalRow = { id: string; n: number; category?: Category; sampleId?: string | null; name: string; done: number; total: number; rate: Rate };
type TodayData = {
  today: string;
  date: string;
  weekDays: StripDay[];
  summary: { total: number; done: number; rate: Rate };
  items: Item[];
  missed: Missed[];
  goals: GoalRow[];
  notStarted: { firstDate: string; count: number } | null;
};

/** 마지막으로 본 마우스 · 손가락 자리 (창 좌표). 마우스가 창 밖이거나 아직 모르면 null */
let pointer: { x: number; y: number; touch: boolean } | null = null;

/** 본문이 화면에서 dy 만큼 움직이면(+ 아래 · - 위) 지금은 없던 완료 · 옮기기 단추가 포인터 아래로 오는가 */
function wouldHit(dy: number) {
  const p = pointer;
  if (!p) return false;
  const slop = p.touch ? 16 : 0; // 손가락 누름은 단추 바로 바깥도 그 단추로 간다
  return [...document.querySelectorAll(".td .missed-act, .td .goal-check")].some((b) => {
    const r = b.getBoundingClientRect();
    const under = (shift: number) => p.x >= r.left && p.x <= r.right && p.y >= r.top + shift - slop && p.y <= r.bottom + shift + slop;
    return under(dy) && !under(0);
  });
}

let passTimer = 0;

/** 알림이 뜨는 동시에, 다음에 누를 놓친 일 줄(rowIds)의 단추를 덮으면 그만큼만 화면을 올린다 (rv-173 · rv-175 · rv-177).
 *  올려서 다른 단추가 포인터 아래로 오게 되면 그 줄은 올리지 않는다 (rv-174).
 *  알림이 나타나는 순간부터 다 올릴 때까지 알림은 누름을 통과시킨다 — 단추를 겨냥한 누름이 막 나타난 [되돌리기]에 가지 않게.
 *  알림을 띄운 바로 뒤(그려지기 전)에 부른다 */
function liftAboveToast(testid: string, rowIds: (string | undefined)[], tries = 60, height = 0) {
  const area = document.querySelector<HTMLElement>(".toast-region");
  const pass = (ms: number) => {
    window.clearTimeout(passTimer);
    passTimer = window.setTimeout(() => area?.removeAttribute("data-pass"), ms);
  };
  area?.setAttribute("data-pass", "");
  pass(tokenMs("d6") * 4); // 알림을 끝내 못 찾아도 풀린다
  window.requestAnimationFrame(() => {
    const toast = [...document.querySelectorAll<HTMLElement>(`.seed-snackbar__root[data-open][data-testid="${testid}"]`)].pop();
    const region = toast?.closest(".toast-region");
    // 알림이 제 높이가 될 때까지(두 프레임 같은 값) 기다린다
    if (!toast || !region || !toast.offsetHeight || toast.offsetHeight !== height) {
      if (tries > 0) liftAboveToast(testid, rowIds, tries - 1, toast?.offsetHeight ?? 0);
      else pass(0);
      return;
    }
    // 나타나는 중(크기 변화)에도 다 뜬 뒤의 윗선을 쓴다
    const rs = getComputedStyle(region);
    const top = region.getBoundingClientRect().bottom - parseFloat(rs.paddingBottom) - toast.offsetHeight;
    const side = toast.getBoundingClientRect();
    let by = 0;
    for (const id of rowIds) {
      if (!id) continue;
      for (const b of document.querySelectorAll(`.td-missed [data-missed-id="${id}"] .missed-act`)) {
        const r = b.getBoundingClientRect();
        if (r.top >= window.innerHeight || r.bottom <= top || r.right <= side.left || r.left >= side.right) continue;
        const d = r.bottom - top + parseFloat(rs.paddingTop);
        if (d > by && !wouldHit(-d)) by = d;
      }
    }
    if (!by) return pass(0);
    pass(tokenMs("d6") + tokenMs("d2"));
    window.scrollBy({ top: by, behavior: reducedMotion() ? "auto" : "smooth" });
  });
}

/** 놓친 일을 처리해 화면이 짧아지면, 맨 아래 가까이에서는 브라우저가 화면을 끌어내려 윗줄 단추가 포인터 아래로 온다 (rv-174).
 *  그래서 처리 순간의 높이를 붙잡고, 저장이 끝나고 줄이 접힌 뒤 남는 빈 만큼 부드럽게 옮기며 놓는다 (rv-176).
 *  · 옮기는 거리는 「다른 단추가 포인터 아래로 오지 않는」 가장 먼 곳까지 — 모자란 만큼은 포인터가 비켜난 뒤 마저 옮긴다
 *  · 알림이 떠 있는 동안 빈 곳이 화면의 4분의 1 이하면 그대로 둔다 (연달아 누를 때 화면이 움직이지 않게)
 *  · 빈 곳이 이미 없으면 그냥 놓는다. 옮기는 동안의 누름은 버린다
 *  날짜를 바꾸거나 창 폭이 바뀌거나 화면을 떠나면 바로 놓는다 */
function useHoldHeight() {
  const drop = useRef<() => void>(() => {});
  const blockUntil = useRef(0);
  useEffect(() => {
    const track = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
    };
    const gone = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = null;
    };
    const block = (e: MouseEvent) => {
      // 키보드 누름(detail 0)은 그대로 둔다
      if (e.detail === 0 || performance.now() >= blockUntil.current || !(e.target as Element).closest(".app-page")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    let width = window.innerWidth;
    const resize = () => {
      if (window.innerWidth === width) return; // 폰 주소창 때문에 높이만 바뀌는 것은 넘긴다
      width = window.innerWidth;
      drop.current();
    };
    window.addEventListener("pointermove", track, true);
    window.addEventListener("pointerdown", track, true);
    window.addEventListener("click", block, true);
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", gone);
    return () => {
      window.removeEventListener("pointermove", track, true);
      window.removeEventListener("pointerdown", track, true);
      window.removeEventListener("click", block, true);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", gone);
      drop.current();
    };
  }, []);
  /** 붙잡는다. 돌려주는 함수는 저장이 끝났을 때(성공 · 실패) 부른다 */
  const hold = () => {
    const page = document.querySelector<HTMLElement>(".app-page");
    if (!page) return () => {};
    // 높이를 먼저 읽고 앞의 붙잡음을 놓는다 — 놓은 뒤에 읽으면 그 사이에 화면이 끌려 내려간다 (연달아 처리할 때)
    const height = page.getBoundingClientRect().height;
    drop.current();
    page.style.minHeight = `${height}px`;
    let pending = true;
    let since = performance.now();
    let mine = false; // 지금 움직임이 여기서 시작한 것인가
    let lastY = window.scrollY;
    const timer = window.setInterval(() => {
      // 옮기기 시트가 열려 있으면 화면 스크롤이 잠겨 값이 달라진다 — 닫힐 때까지 그대로 붙잡는다
      if (document.querySelector('[data-testid="reschedule-sheet"]')) return;
      const now = performance.now();
      const scrolling = window.scrollY !== lastY;
      lastY = window.scrollY;
      if (scrolling) {
        if (mine) blockUntil.current = now + 200;
        return;
      }
      mine = false;
      if (pending || now - since < tokenMs("d6") * 2) return; // 줄이 접히고 알림이 뜰 때까지
      const body = page.querySelector(".td");
      if (!body) return drop.current();
      // 닫힌 시트가 아니라 본문(.td) 아래끝이 기준
      const extra = page.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(page).paddingBottom);
      const over = window.scrollY - Math.max(0, document.documentElement.scrollHeight - Math.max(0, extra) - window.innerHeight);
      if (over <= 1) return drop.current();
      if (over <= window.innerHeight / 4 && document.querySelector(".seed-snackbar__root[data-open]")) return;
      let by = Math.ceil(over);
      while (by > 0 && wouldHit(by)) by -= 4;
      if (by <= 0) return;
      mine = true;
      blockUntil.current = now + 200;
      window.scrollBy({ top: -by, behavior: reducedMotion() ? "auto" : "smooth" });
    }, 100);
    drop.current = () => {
      window.clearInterval(timer);
      page.style.minHeight = "";
      drop.current = () => {};
    };
    return () => {
      pending = false;
      since = performance.now();
    };
  };
  return { hold, release: () => drop.current() };
}

/** 체크를 로컬 데이터에 먼저 반영 (낙관적) — 달성률 · 요일 띠 · 목표별 숫자가 함께 바뀐다 */
function applyCheck(d: TodayData, itemId: string, done: boolean): TodayData {
  const item = d.items.find((i) => i.id === itemId);
  if (!item) return d;
  const items = d.items.map((i) => (i.id === itemId ? { ...i, done } : i));
  const nDone = items.filter((i) => i.done).length;
  const weekDays = d.weekDays.map((w) => {
    if (w.date !== d.date) return w;
    const cells = w.cells.map((c) => ({ ...c }));
    // 지난 날의 안 한 칸은 planned 가 아니라 missed 다 — 체크할 때는 둘 다에서 한 칸만 찾는다 (rv-162)
    const idx = cells.findIndex((c) => c.goal === item.n && (done ? c.state !== "done" : c.state === "done"));
    if (idx >= 0) cells[idx].state = done ? "done" : d.date < d.today ? "missed" : "planned";
    return { ...w, cells, done: cells.filter((c) => c.state === "done").length };
  });
  // 목표는 id 로 찾는다 — 색이 같은 목표가 둘이어도 하나만 바뀐다 (A-17)
  const goals = d.goals.map((g) => {
    if (g.id !== item.goalId) return g;
    const gd = Math.max(0, Math.min(g.total, g.done + (done ? 1 : -1)));
    return { ...g, done: gd, rate: percent(gd, g.total) };
  });
  return { ...d, items, weekDays, goals, summary: { total: items.length, done: nDone, rate: percent(nDone, items.length) } };
}

/** 놓친 일을 처리한 직후 목록 · 요일 띠 · 목표별 숫자를 같은 기록에서 다시 맞춘다 (낙관적). 서버 응답이 오면 다시 불러와 덮어쓴다 */
function applyMissed(d: TodayData, m: Missed, action: "move" | "done" | "next-week", target?: string): TodayData {
  const weekDays = d.weekDays.map((w) => {
    let cells = w.cells.map((c) => ({ ...c }));
    if (w.date === m.date) {
      const i = cells.findIndex((c) => c.goal === m.n && c.state === "missed");
      if (i >= 0) {
        if (action === "done") cells[i].state = "done";
        else cells = cells.filter((_, k) => k !== i);
      }
    }
    if (action === "move" && target && w.date === target) cells.push({ goal: m.n, state: "planned" });
    return { ...w, cells, planned: cells.length, done: cells.filter((c) => c.state === "done").length };
  });
  const inWeek = (date?: string) => !!date && d.weekDays.some((w) => w.date === date);
  // 이번 주 목표별 숫자 — 지난주의 놓친 일(주 첫날 · D-01)은 옮겨 올 때만 더해진다
  const goals = d.goals.map((g) => {
    if (g.id !== m.goalId) return g;
    const total = Math.max(0, g.total - (action !== "done" && inWeek(m.date) ? 1 : 0) + (action === "move" && inWeek(target) ? 1 : 0));
    const done = g.done + (action === "done" && inWeek(m.date) ? 1 : 0);
    return { ...g, done, total, rate: percent(done, total) };
  });
  return { ...d, weekDays, goals, missed: d.missed.filter((x) => x.id !== m.id) };
}

/** 저장에 실패한 놓친 일 처리 하나만 되돌린다 — 그 사이에 한 다른 체크 · 처리는 그대로 둔다 (A-16) */
function revertMissed(d: TodayData, m: Missed, at: number, action: "move" | "done" | "next-week", target?: string): TodayData {
  if (d.missed.some((x) => x.id === m.id)) return d;
  const weekDays = d.weekDays.map((w) => {
    const cells = w.cells.map((c) => ({ ...c }));
    if (action === "move" && target && w.date === target) {
      const i = cells.map((c) => c.goal === m.n && c.state === "planned").lastIndexOf(true);
      if (i >= 0) cells.splice(i, 1);
    }
    if (w.date === m.date) {
      const i = action === "done" ? cells.findIndex((c) => c.goal === m.n && c.state === "done") : -1;
      if (i >= 0) cells[i].state = "missed";
      else cells.push({ goal: m.n, state: "missed" });
    }
    return { ...w, cells, planned: cells.length, done: cells.filter((c) => c.state === "done").length };
  });
  const inWeek = (date?: string) => !!date && d.weekDays.some((w) => w.date === date);
  const goals = d.goals.map((g) => {
    if (g.id !== m.goalId) return g;
    const total = Math.max(0, g.total + (action !== "done" && inWeek(m.date) ? 1 : 0) - (action === "move" && inWeek(target) ? 1 : 0));
    const done = Math.max(0, g.done - (action === "done" && inWeek(m.date) ? 1 : 0));
    return { ...g, done, total, rate: percent(done, total) };
  });
  const missed = [...d.missed];
  missed.splice(Math.min(Math.max(at, 0), missed.length), 0, m);
  return { ...d, weekDays, goals, missed };
}

/** 모두 완료 메달 카드 — 마지막 체크 때는 체크 모션이 끝난 뒤 펼쳐지고, 처음부터 완료면 바로 보인다. 체크를 풀면 접힌다 (A-18) */
function DoneSlot({ show, children }: { show: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(show);
  const enter = useRef(false);
  useEffect(() => {
    if (!show || mounted) return;
    enter.current = true;
    if (reducedMotion()) {
      setMounted(true);
      return;
    }
    const id = window.setTimeout(() => setMounted(true), tokenMs("d6") + tokenMs("d2"));
    return () => window.clearTimeout(id);
  }, [show, mounted]);
  if (!mounted) return null;
  return (
    <RowCollapse present={show} enter={enter.current} onExited={() => setMounted(false)} className="td-done-slot">
      {children}
    </RowCollapse>
  );
}

/** 응답을 기다리는 중인 새싹 연출 기록 키 — 저장 실패 때 지워 다시 연출이 나오게 한다 */
const sproutPending = new Set<string>();

export default function TodayScreen() {
  const loc = useLocation();
  const [picked, setPicked] = useState<string | null>(loc.params.get("date"));
  const q = useFetch<TodayData>(picked ? `/api/today?date=${picked}` : "/api/today");
  const toast = useToast();
  const [sheetFor, setSheetFor] = useState<Missed | null>(null);
  // 생동감 묶음 — #7 체크 +1 · #8 모두 완료 새싹 · #5/#10 처리한 놓친 항목 줄이 접히며 사라짐
  const [plusKey, setPlusKey] = useState(0);
  const [sproutPlay, setSproutPlay] = useState(false);
  const [leaving, setLeaving] = useState<{ m: Missed; at: number }[]>([]);
  const tablet = useIsTablet();
  const data = q.data;
  const missedTitleRef = useRef<HTMLHeadingElement>(null);
  const dateTitleRef = useRef<HTMLHeadingElement>(null);
  const held = useHoldHeight();
  const focusDateTitle = useRef(false);
  const goDateTitle = () => {
    const el = dateTitleRef.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    focusQuiet(el);
  };
  // 요일 띠에서 날짜를 고르면 바뀐 날짜 제목으로 올라가 초점을 둔다 (wk-24)
  useEffect(() => {
    held.release(); // 다른 날짜에는 붙잡은 높이를 넘기지 않는다
    if (focusDateTitle.current && data) {
      focusDateTitle.current = false;
      goDateTitle();
    }
  }, [data?.date]);
  const goMissed = () => {
    const el = missedTitleRef.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    focusQuiet(el);
  };

  const state = useMemo(() => {
    if (!data) return "default";
    const isToday = data.date === data.today;
    // 「시작 전」은 오늘을 보고 있고 오늘 할 일이 없을 때만 (A-19)
    if (data.items.length === 0 && isToday) return data.notStarted ? "not-started" : "empty";
    if (data.date > data.today) return "future-day";
    if (data.date < data.today) return weekStart(data.date) === weekStart(data.today) ? "past-day" : "past-week-day";
    if (data.items.length > 0 && data.items.every((i) => i.done) && data.missed.length === 0) return "all-done";
    return data.missed.length > 0 ? "missed" : "default";
  }, [data]);

  // 상태 전용 문구가 없으면 default 문구를 쓴다 (모두 완료 상태에서도 목록을 그대로 보인다)
  const key = (k: string) => (has(`screens.today.${state}.${k}`) ? `screens.today.${state}.${k}` : `screens.today.default.${k}`);

  const toggle = (item: Item) => {
    if (!data) return;
    const done = !item.done;
    let sproutMemo: string | null = null;
    // 체크할 때만 +1 이 떠오르고(해제는 없음), 이 체크로 「오늘 할 일 모두 완료」가 되는 순간 새싹이 자란다 — 같은 날 한 번만 (25절 #7 · #8)
    if (done) {
      setPlusKey((k) => k + 1);
      const after = applyCheck(data, item.id, true);
      const wasAll = data.items.every((i) => i.done) && data.missed.length === 0;
      if (!wasAll && after.items.every((i) => i.done) && after.missed.length === 0 && data.date === data.today) {
        // 「연출을 이미 봤다」 기록은 서버 응답이 성공한 뒤에 남긴다 — 저장이 실패해 다시 체크하면 연출이 다시 나온다. 응답을 기다리는 동안의 재체크는 메모리 표시로 막는다
        const memo = `chagok.sprout.${data.date}`;
        let seen = sproutPending.has(memo);
        try {
          seen = seen || sessionStorage.getItem(memo) === "1";
        } catch {
          /* 기억 못 해도 연출은 한 번 */
        }
        if (!seen) sproutPending.add(memo);
        sproutMemo = memo;
        if (!seen) {
          setSproutPlay(true);
          window.setTimeout(() => setSproutPlay(false), tokenMs("d6") * 5);
        }
      }
    }
    q.set((prev) => applyCheck(prev, item.id, done));
    const memoKey = sproutMemo;
    send("POST", "/api/today/check", { date: data.date, item: item.item, done, id: item.id })
      .then(() => {
        if (!memoKey) return;
        try {
          sessionStorage.setItem(memoKey, "1");
        } catch {
          /* 기억 못 해도 연출은 한 번 */
        }
      })
      .catch(() => {
      if (memoKey) sproutPending.delete(memoKey);
      // 실패한 이 항목만 되돌린다 — 그 사이에 한 다른 체크는 그대로 (A-16)
      q.set((prev) => applyCheck(prev, item.id, !done));
      toast.saveFailed(() => toggle({ ...item, done: !done }));
    });
  };

  const handleMissed = (m: Missed, action: "move" | "done" | "next-week", targetDate?: string) => {
    if (!data) return;
    const at = data.missed.findIndex((x) => x.id === m.id);
    const nextId = data.missed[at + 1]?.id;
    const settled = held.hold();
    const pressedAt = performance.now();
    // #10 미루기 FLIP — 줄의 아이콘 위치를 먼저 재 두고, 갱신 뒤 도착 칸이 생기면 사본이 날아가 앉는다. 줄은 #5 처럼 접히며 사라진다
    const rowEl = document.querySelector<HTMLElement>(`[data-missed-id="${m.id}"]`);
    const fromRect = (rowEl?.querySelector<HTMLElement>(".glyph-wrap, .glyph") ?? rowEl)?.getBoundingClientRect();
    setLeaving((l) => [...l, { m, at }]);
    q.set((prev) => applyMissed(prev, m, action, targetDate));
    setSheetFor(null);
    if (fromRect && action !== "done") {
      // 도착 칸은 갱신 · 줄 접힘 · 시트 닫힘이 끝난 뒤에야 제자리라 FlipFly 가 가만히 있을 때 다시 찾아 잰다 (rv-152)
      const colSel = () => (action === "move" && targetDate ? document.querySelector<HTMLElement>(`.td-week .wday[data-date="${targetDate}"]`) : null);
      // 칸이 5개를 넘으면 쌓기가 「칸 4개 + 더보기 표시」가 되므로 전체 개수는 칸 + 더보기 숫자로 센다
      const totalIn = (col: HTMLElement | null) => (col ? col.querySelectorAll(".stack .cell").length + Number(col.querySelector<HTMLElement>(".stack .more")?.dataset.n ?? 0) : 0);
      const countBefore = totalIn(colSel());
      const tpl = document.querySelector<HTMLElement>(`.td-week .stack .cell.g-${m.n}[data-state="planned"]`) ?? document.querySelector<HTMLElement>(`.td-week .stack .cell.g-${m.n}`) ?? document.querySelector<HTMLElement>(".td-week .stack .cell");
      flyCell({
        from: fromRect,
        template: tpl,
        resolve: action !== "move" ? null : () => {
          const col = colSel();
          if (!col || totalIn(col) <= countBefore) return null;
          // 새 칸은 같은 상태 안에서 맨 뒤에 놓이므로 보이는 마지막 놓임 칸(가득 찼으면 더보기 표시 자리)이 도착 자리다
          const more = col.querySelector<HTMLElement>(".stack .more");
          if (more) return more;
          const planned = [...col.querySelectorAll<HTMLElement>('.stack .cell[data-state="planned"]')];
          return planned[planned.length - 1] ?? null;
        },
      });
    }
    const undo = () => {
      send("POST", "/api/today/missed", { date: m.date, item: m.item, id: m.id, action: "undo", target: targetDate })
        .then(() => q.reload())
        .catch(() => toast.show({ message: t("common.toast.undo-failed"), action: { label: t("common.action.retry"), onClick: undo }, testid: "undo-failed-toast" }));
    };
    // 저장이 끝난 뒤에 성공을 알린다 — 실패하면 성공 문구 없이 항목이 제자리로 돌아온다 (wk-14)
    send("POST", "/api/today/missed", { date: m.date, item: m.item, id: m.id, action, target: targetDate })
      .then(() => {
        q.reload();
        // 줄이 다 접힌 뒤에 알린다 — 다음 줄이 제자리에 온 상태에서, 알림이 뜨는 동시에 올릴 수 있게 (rv-175)
        const wait = reducedMotion() ? 0 : Math.max(0, tokenMs("d4") + tokenMs("d2") - (performance.now() - pressedAt));
        window.setTimeout(() => {
          if (location.pathname !== "/today") return; // 그 사이에 화면을 떠나면 알리지 않는다 (wk-27)
          const testid = action === "move" ? "moved-toast" : action === "next-week" ? "next-week-toast" : "done-toast";
          const message = action === "move" ? t("screens.today.missed.moved-toast", { weekday: weekdayChar(targetDate!) }) : action === "next-week" ? t("screens.today.missed.next-week-toast") : t("screens.today.missed.done-toast");
          toast.show({ message, action: { label: t("common.action.undo"), onClick: undo }, testid });
          settled();
          liftAboveToast(testid, [nextId]);
        }, wait);
      })
      .catch(() => {
        setLeaving((l) => l.filter((x) => x.m.id !== m.id));
        q.set((prev) => revertMissed(prev, m, at, action, targetDate));
        toast.saveFailed(() => handleMissed(m, action, targetDate));
        settled();
        // 되돌아온 줄과 바로 다음 줄 (rv-177)
        liftAboveToast("save-failed-toast", [m.id, nextId]);
      });
  };

  if (q.error) {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)}><ErrorState screen="today" onRetry={q.reload} /></SkeletonScreen>
      </AppShell>
    );
  }
  if (!data) {
    return (
      <AppShell current="today">
        <SkeletonScreen title={dateLong(TODAY)} always><SkeletonRows label={t("screens.today.loading.label")} panels={["ring", 4, 2]} className="sk-today" /></SkeletonScreen>
      </AppShell>
    );
  }

  const isToday = data.date === data.today;
  const weekendNow = ["sat", "sun"].includes(weekdayOf(data.today));
  const sorted = data.items;
  const locked = state === "future-day";
  const dateTitle = dateLong(data.date);
  const todayChip =
    !isToday ? (
      <ActionButton variant="neutralWeak" size="xsmall" className="today-chip" onClick={() => { setPicked(TODAY); focusHeadingSoon(); }} data-testid="today-chip">
        {t(key("today-chip"))}
      </ActionButton>
    ) : null;

  // 할 일이 하나도 없는 날 — 틀(날짜 · 요일 띠 · 놓친 일 · 목표별)은 그대로, 「오늘 할 일」 자리만 카드 (A-14 · A-15)
  const blank = data.items.length === 0;
  const headBlock = (
    <section className="td-head">
      <div className="td-head-tx">
        <h1 className="h1" ref={dateTitleRef} tabIndex={-1}>{dateTitle}</h1>
        {todayChip}
      </div>
      {/* 빈 날은 카드가 그림을 가진다. 모두 완료에서는 자리를 남겨 제목 · 목록이 움직이지 않게 (A-18) */}
      {blank ? null : <HeroImage asset="hero-sprout" className={state === "all-done" ? "td-hero td-hero-off" : "td-hero"} />}
    </section>
  );

  const listTitleDate = state === "past-day" || state === "past-week-day" || state === "future-day" ? dateShort(data.date) : "";
  const heroLabel = !isToday && has(key("hero-label-day")) ? t(key("hero-label-day"), { date: dateShort(data.date) }) : t(key("hero-label"));
  const heroDetail = state === "future-day" ? t("screens.today.future-day.hero-detail-future", { total: data.summary.total }) : t(key("hero-detail"), { total: data.summary.total, done: data.summary.done });
  const viewWeek = weekStart(data.date);
  const stripTitle = viewWeek === weekStart(data.today) ? t(key("week-strip-label")) : weekLabel(viewWeek, data.today);
  const goalSummaryTitle =
    state === "past-week-day"
      ? viewWeek === prevWeekStart(weekStart(data.today))
        ? t("screens.today.past-week-day.goal-summary-label-day")
        : t("screens.today.past-week-day.goal-summary-label-range", { range: weekRangeText(viewWeek) })
      : t(key("goal-summary-label"));
  const heroPeriod = isToday ? t("common.rate-period.today") : t("common.rate-period.review", { range: dateShort(data.date) });
  const none = data.summary.rate === null;
  const meter = blank ? null : (
    <SurfacePanel tone="hero" className="td-meter">
      <AchievementMeter
        size="large"
        value={data.summary.rate}
        label={none ? rateText(null, heroPeriod, () => "") : heroLabel}
        detail={none ? undefined : heroDetail}
        ariaLabel={rateAriaText(data.summary.rate, heroPeriod, undefined, (n) => t("common.format.percent", { n }))}
        plusKey={plusKey}
      />
      {/* phone 은 모두 완료 새싹이 링 카드에서 자란다 — 누른 자리에서 보인다 (A-18) */}
      {!tablet && state === "all-done" ? (
        <span className="meter-sprout" aria-hidden="true">
          <SproutGrowth stage={2} play={sproutPlay} size="x12" delayMs={tokenMs("d6")} />
        </span>
      ) : null}
    </SurfacePanel>
  );

  const doneCard = (
    <DoneSlot key={data.date} show={state === "all-done"}>
      <SurfacePanel className="td-done">
        <StateArt
          kind="complete"
          asset="hero-medal"
          alt={t("screens.today.all-done.complete-art-alt")}
          title={t("screens.today.all-done.done-title")}
          description={t("screens.today.all-done.done-desc")}
          action={
            <BrandActionButton size="large" onClick={() => navigate(weekendNow ? `/week-plan?week=${nextWeekStart(weekStart(data.today))}` : "/week-plan")} data-testid="open-week-plan-button">
              {t(weekendNow ? "screens.today.all-done.open-week-plan-weekend" : "screens.today.all-done.open-week-plan")}
            </BrandActionButton>
          }
        />
      </SurfacePanel>
    </DoneSlot>
  );

  // 빈 날 카드 (26.2) — 시작 전 · 오늘 비었음 · 지난 날 · 앞날
  const firstDate = data.notStarted?.firstDate;
  const startWeek = firstDate ? weekStart(firstDate) : "";
  const startDesc = !data.notStarted
    ? ""
    : startWeek === weekStart(data.today)
      ? t("screens.today.not-started.state-desc-this-week", { n: data.notStarted.count })
      : startWeek === nextWeekStart(weekStart(data.today))
        ? t("screens.today.not-started.state-desc", { n: data.notStarted.count })
        : t("screens.today.not-started.state-desc-later", { week: weekLabel(startWeek, data.today), n: data.notStarted.count });
  const openPlan = (to: string, label: string) => (
    <BrandActionButton size="large" onClick={() => navigate(to)} data-testid="open-week-plan-button">
      {label}
    </BrandActionButton>
  );
  const blankCard = !blank ? null : (
    <SurfacePanel key="blank" className="td-blank">
      {state === "not-started" && data.notStarted ? (
        <StateArt
          kind="notice"
          asset="hero-sun-cloud"
          title={t("screens.today.not-started.state-title", { date: dateLong(data.notStarted.firstDate) })}
          description={startDesc}
          action={openPlan(`/week-plan?week=${data.notStarted.firstDate}`, t("screens.today.not-started.open-week-plan"))}
        />
      ) : state === "empty" ? (
        <StateArt kind="empty" asset="hero-empty-box" title={t("screens.today.empty.state-title")} action={openPlan("/week-plan", t("screens.today.empty.open-week-plan"))} />
      ) : (
        <StateArt kind="empty" asset="hero-empty-box" description={t(key("empty-note"))} className="td-blank-quiet" />
      )}
    </SurfacePanel>
  );

  // 처리한 놓친 항목은 접히며 사라진다 (#5) — 갱신된 목록에 이미 없는 항목의 사본(leaving)을 원래 자리에 끼워 접는다
  const missedRows = (() => {
    const rows: { m: Missed; gone: boolean }[] = data.missed.map((m) => ({ m, gone: false }));
    [...leaving]
      .sort((a, b) => a.at - b.at)
      .forEach(({ m, at }) => {
        if (!rows.some((r) => r.m.id === m.id)) rows.splice(Math.min(Math.max(at, 0), rows.length), 0, { m, gone: true });
      });
    return rows;
  })();
  const missedBlock =
    data.missed.length > 0 || leaving.length > 0 ? (
      <div key="missed" className="td-missed">
        <div className="sec-head">
          <h2 className="sec-title td-missed-title" ref={missedTitleRef} tabIndex={-1}>
            <GlyphIcon name="warn" size={24} />
            {t("screens.today.missed.missed-title", { n: data.missed.length })}
          </h2>
          <p className="sec-sub">{t("screens.today.missed.missed-hint")}</p>
        </div>
        <ul className="rows rows-collapse">
          {missedRows.map(({ m, gone }) => (
            <RowCollapse key={m.id} as="li" present={!gone} onExited={() => setLeaving((l) => l.filter((x) => x.m.id !== m.id))}>
              <div className={`row g-${m.n}`} data-missed="true" data-missed-id={m.id}>
                <GlyphIcon name={iconFor(m)} size={40} badge goal={m.n as GoalN} />
                <span className="row-tx">
                  <strong>{m.name}</strong>
                  <span>{dateLong(m.date)}</span>
                </span>
                <span className="missed-acts">
                  <ActionButton variant="neutralWeak" size="small" className="missed-act" onClick={() => handleMissed(m, "done")} data-testid="missed-done-button">
                    {t("screens.today.missed.missed-done-button")}
                  </ActionButton>
                  <ActionButton variant="neutralWeak" size="small" className="missed-act" onClick={() => setSheetFor(m)} data-testid="missed-move-button">
                    {t("screens.today.missed.missed-move-button")}
                  </ActionButton>
                </span>
              </div>
            </RowCollapse>
          ))}
        </ul>
      </div>
    ) : null;

  const listBlock = (
      <section className="td-list">
        {/* 읽는 순서 = 보이는 순서: 제목 → 체크 행 → 놓친 일 (모든 폭). 빈 날만 놓친 일이 맨 앞 (A-14).
            key 를 두어 빈 날 여부가 바뀌어도 묶음이 새로 만들어지지 않고 자리만 옮긴다 */}
        {blank ? missedBlock : null}
        <div key="head" className="sec-head">
          <h2 className="sec-title">{t(key("list-title"), { date: listTitleDate })}</h2>
          {blank ? null : <p className="sec-sub">{locked ? t("screens.today.future-day.future-notice") : t(key("list-hint"))}</p>}
        </div>
        {blankCard}
        <ul key="rows" className="rows">
          {sorted.map((i) => (
            <li key={i.id} className={`row g-${i.n}`} data-done={i.done}>
              <GoalCheck
                goal={i.n as GoalN}
                checked={i.done}
                locked={locked}
                label={locked ? t("screens.today.future-day.check-item-locked-aria", { name: i.name }) : t(i.done ? key("check-item-done-aria") : key("check-item-aria"), { name: i.name })}
                onToggle={() => toggle(i)}
              />
              <GlyphIcon name={iconFor(i)} size={40} badge goal={i.n as GoalN} />
              <span className="row-tx">
                <strong>{i.name}</strong>
              </span>
              <span className={`row-time num ${i.time ? "" : "unset"}`}>{fmtTime(i.time) ?? t(key("time-unset"))}</span>
            </li>
          ))}
        </ul>
        {blank ? null : missedBlock}
      </section>
    );

  // 옮기기 시트 — 목표 기간(from ~ to) 밖 요일과, 다음 주 전에 끝나는 목표의 넘기기는 미리 막는다 (rv-164). from · to 가 없는 옛 응답이면 막지 않는다
  const inPeriod = (d: string) => (!sheetFor?.from || d >= sheetFor.from) && (!sheetFor?.to || d <= sheetFor.to);
  const nextOk = !sheetFor?.to || sheetFor.to >= nextWeekStart(weekStart(data.today));
  const aheadDays = weekDates(data.today).filter((d) => d >= data.today);
  const periodReason =
    sheetFor?.to && (!nextOk || aheadDays.some((d) => d > sheetFor.to!))
      ? t("common.reason.goal-ended", { date: dateShort(sheetFor.to) })
      : sheetFor?.from && aheadDays.some((d) => d < sheetFor.from!)
        ? t("common.reason.goal-not-started", { date: dateShort(sheetFor.from) })
        : null;

  const select = (d: string) => {
    if (d === data.date) {
      goDateTitle();
      return;
    }
    focusDateTitle.current = true;
    setPicked(d === TODAY ? TODAY : d);
  };
  const weekBlock = (
    <section className="td-week">
      <div className="sec-head">
        <h2 className="sec-title">{stripTitle}</h2>
      </div>
      <SurfacePanel className="td-week-panel">
        <WeekStrip days={data.weekDays} today={data.today} selected={data.date} onSelect={select} sprout={tablet ? { date: data.today, show: state === "all-done", play: sproutPlay, delayMs: tokenMs("d6") } : undefined} />
      </SurfacePanel>
    </section>
  );

  const goalsBlock = data.goals.length === 0 ? null : (
      <section className="td-goals">
        <div className="sec-head">
          <h2 className="sec-title">{goalSummaryTitle}</h2>
        </div>
        <div className="goal-rows">
            {data.goals.map((g) => (
              <AchievementMeter
                key={g.id}
                size="compact"
                value={g.rate}
                goal={g.n as GoalN}
                name={g.name}
                sub={g.rate === null ? rateText(null, stripTitle, () => "") : t("common.goal-count.label", { week: stripTitle, done: g.done, total: g.total })}
                ariaLabel={rateAriaText(g.rate, stripTitle, g.name, () => t("common.goal-count.aria", { week: stripTitle, done: g.done, total: g.total }))}
              />
            ))}
        </div>
      </section>
    );

  return (
    <AppShell current="today">
      <div className="td" data-state={state} data-blank={blank || undefined}>
        {headBlock}
        {/* 빈 날에는 놓친 일 섹션이 바로 이어지므로 그리로 데려가는 배너를 두지 않는다 */}
        {blank ? null : (
        <div className="td-meter-wrap">
          {meter}
          {data.missed.length > 0 ? (
            <MissedSummaryRow
              count={data.missed.length}
              label={t("screens.today.missed.missed-summary", { n: data.missed.length })}
              ariaLabel={t("screens.today.missed.missed-summary-aria", { n: data.missed.length })}
              onPress={goMissed}
            />
          ) : null}
        </div>
        )}
        <div className="td-left">
          {listBlock}
          {doneCard}
        </div>
        <div className="td-right">
          {weekBlock}
          {goalsBlock}
        </div>
      </div>
      <Sheet
        open={!!sheetFor}
        onOpenChange={(o) => !o && setSheetFor(null)}
        testid="reschedule-sheet"
        title={t("screens.today.missed.reschedule-sheet.title")}
        description={sheetFor?.name}
        footer={
          <ActionButton variant="neutralWeak" size="large" disabled={!nextOk} onClick={() => sheetFor && handleMissed(sheetFor, "next-week")} data-testid="reschedule-next-week-option">
            {t("screens.today.missed.reschedule-sheet.next-week-option")}
          </ActionButton>
        }
      >
        <div className="chips" role="group">
          {weekDates(data.today).map((d) => {
            const ok = d >= data.today && inPeriod(d);
            const w = weekdayOf(d) as Weekday;
            return (
              <button
                key={d}
                type="button"
                className="chip-day"
                disabled={!ok}
                aria-label={t("screens.today.missed.reschedule-sheet.day-option-aria", { weekday: weekdayChar(d) })}
                data-testid={ok ? "reschedule-day-option" : undefined}
                data-weekday={w}
                onClick={() => sheetFor && handleMissed(sheetFor, "move", d)}
              >
                <small>{weekdayChar(d)}</small>
                <b className="num">{Number(d.slice(8))}</b>
              </button>
            );
          })}
        </div>
        {weekDates(data.today).some((d) => d < data.today) ? <p className="reason" data-testid="past-day-reason">{t("screens.today.missed.reschedule-sheet.past-day-reason")}</p> : null}
        {periodReason ? <p className="reason" data-testid="period-reason">{periodReason}</p> : null}
      </Sheet>
    </AppShell>
  );
}
