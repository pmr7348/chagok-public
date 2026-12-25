import { http, HttpResponse, type RequestHandler } from "msw";
import {
  goalDetailApi, goalListApi, monthApi, neverResolve, noticeApi, pastGoalsApi, reviewApi, serverError,
  settingsApi, startApi, termsApi, todayApi, weekPickerApi, weekPlanApi, withdrawApi,
} from "./api.ts";

// screen id → state id → 그 상태를 만드는 msw 핸들러
// 모든 화면×필수 상태는 /{screen-id}?state={state-id} 로 열린다 (check-coverage · capture 가 이 주소로 들어온다)
// 화면은 응답(빈 목록 · 오류 코드 · 지연)만 보고 상태를 그린다 — 화면 코드에 캡처용 분기 없음
export const scenarios: Record<string, Record<string, RequestHandler[]>> = {
  start: {
    default: [...startApi("login")],
    loading: [neverResolve("/api/onboarding")],
    error: [...startApi("login-error")],
    "save-error": [...startApi("save-error")],
    "goal-select": [...startApi("goal-select")],
    "goal-select-filtered": [...startApi("goal-select-filtered")],
    "goal-select-direct": [...startApi("goal-select-direct")],
    period: [...startApi("period")],
    "sub-goals": [...startApi("sub-goals")],
    "sub-goals-custom": [...startApi("sub-goals-custom")],
    checklists: [...startApi("checklists")],
    "checklists-custom": [...startApi("checklists-custom")],
    "week-days": [...startApi("week-days")],
    "week-days-late": [...startApi("week-days-late")],
    summary: [...startApi("summary")],
  },
  today: {
    default: [...todayApi({ flags: { missed: false } })],
    loading: [neverResolve("/api/today")],
    "not-started": [...todayApi({ notStarted: true, flags: { empty: true, missed: false } })],
    empty: [...todayApi({ flags: { empty: true, missed: false } })],
    error: [serverError("/api/today")],
    missed: [...todayApi({ flags: { missed: true } })],
    "past-day": [...todayApi({ viewDate: "2026-12-15" })],
    "past-week-day": [...todayApi({ viewDate: "2026-12-10" })],
    "future-day": [...todayApi({ viewDate: "2026-12-18", flags: { missed: false } })],
    "all-done": [...todayApi({ flags: { allDone: true, missed: false } })],
  },
  "week-plan": {
    default: [...weekPlanApi({ mode: "default" })],
    loading: [neverResolve("/api/week-plan")],
    empty: [serverEmptyWeek(), ...weekPlanApi({ mode: "auto-only" })],
    error: [serverError("/api/week-plan")],
    "fresh-week": [...weekPlanApi({ mode: "fresh-week", week: "2026-12-21" })],
    "auto-only": [...weekPlanApi({ mode: "auto-only" })],
  },
  "goal-list": {
    default: [...goalListApi(), ...goalDetailApi()],
    loading: [neverResolve("/api/goals")],
    empty: [...goalListApi({ empty: true })],
    error: [serverError("/api/goals")],
  },
  "goal-detail": {
    default: [...goalListApi(), ...goalDetailApi()],
    loading: [...goalListApi(), neverResolve("/api/goals/:id")],
    empty: [...goalListApi({ blank: "g1" }), ...goalDetailApi({ empty: true })],
    error: [...goalListApi(), serverError("/api/goals/:id")],
  },
  "month-view": {
    default: [...monthApi()],
    loading: [neverResolve("/api/month")],
    empty: [...monthApi({ empty: true })],
    error: [serverError("/api/month")],
  },
  review: {
    default: [...reviewApi()],
    loading: [neverResolve("/api/review")],
    empty: [...reviewApi({ empty: true })],
    error: [serverError("/api/review")],
    "week-planned": [...reviewApi({ planned: "placed" })],
    "gap-week": [...reviewApi({ mode: "gap" })],
  },
  // 주 고르기 — tablet 은 돌아보기 위에 다이얼로그로 뜨므로 뒤 화면용 돌아보기 응답도 함께 건다
  "week-picker": {
    default: [...weekPickerApi({ mode: "auto" }), ...reviewApi({ mode: "auto" })],
    loading: [...weekPickerApi({ yearsNever: true }), ...reviewApi()],
    "year-loading": [...weekPickerApi({ mode: "long", monthsNever: true }), ...reviewApi({ mode: "long" })],
    error: [...weekPickerApi({ mode: "long", failFirst: true }), ...reviewApi({ mode: "long" })],
    "long-history": [...weekPickerApi({ mode: "long" }), ...reviewApi({ mode: "long" })],
    "gap-year": [...weekPickerApi({ mode: "gap" }), ...reviewApi({ mode: "gap" })],
  },
  "past-goals": {
    default: [...pastGoalsApi()],
    loading: [neverResolve("/api/past-goals")],
    empty: [...pastGoalsApi({ empty: true })],
    error: [serverError("/api/past-goals")],
    detail: [...pastGoalsApi({ selected: "p1" })],
  },
  settings: {
    default: [...settingsApi()],
    loading: [neverResolve("/api/me")],
    error: [serverError("/api/me")],
  },
  withdraw: {
    default: [...withdrawApi()],
    loading: [neverResolve("/api/withdraw/summary")],
    error: [serverError("/api/withdraw/summary")],
    confirm: [...withdrawApi({ step: "confirm" })],
    submitting: [...withdrawApi({ step: "submitting" })],
    "withdraw-error": [...withdrawApi({ step: "withdraw-error" })],
    done: [...withdrawApi({ step: "done" })],
  },
  terms: {
    default: [...termsApi({ doc: "terms" })],
    privacy: [...termsApi({ doc: "privacy" })],
    loading: [neverResolve("/api/terms")],
    error: [serverError("/api/terms")],
  },
  notice: {
    default: [...noticeApi("not-found")],
    "session-expired": [...noticeApi("session-expired")],
    maintenance: [...noticeApi("maintenance")],
  },
};

// 체크리스트가 하나도 없는 사용자 — 놓을 항목도 배치도 없는 주간 계획
function serverEmptyWeek(): RequestHandler {
  return http.get("/api/week-plan", () =>
    HttpResponse.json({ today: "2026-12-16", weekStart: "2026-12-14", days: [], blocks: [], tray: [], trayAll: 0, planConfirmed: false, mode: "empty", daysLeft: 5, autoCount: 0, summary: { total: 0, done: 0, missed: 0, goals: [] } }),
  );
}
