import { API_LIVE } from "./env.ts";

// ── 로그인 세션 (live 모드) — 카카오 로그인 뒤 주소 # 뒤로 온 토큰을 저장하고 주소에서 지운다 ──
const KEY = "chagok.session";
type Stored = { access: string; refresh: string; expiresAt: number };

const read = (): Stored | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
};
export const saveSession = (s: Stored) => localStorage.setItem(KEY, JSON.stringify(s));
export const clearSession = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
};
export const getSession = (): Stored | null => (API_LIVE ? read() : null);
export const hasSession = () => getSession() !== null;

/** 방금 카카오 로그인에서 돌아왔는가 — 시작 화면이 한 번만 확인한다 */
let freshLogin = false;
export const takeFreshLogin = () => {
  const v = freshLogin;
  freshLogin = false;
  return v;
};
if (API_LIVE && location.hash.includes("access_token=")) {
  const p = new URLSearchParams(location.hash.slice(1));
  const access = p.get("access_token");
  const refresh = p.get("refresh_token");
  if (access && refresh) {
    const exp = Number(p.get("expires_at")) || Math.floor(Date.now() / 1000) + (Number(p.get("expires_in")) || 3600);
    saveSession({ access, refresh, expiresAt: exp });
    freshLogin = true;
  }
  history.replaceState(history.state, "", location.pathname + location.search);
}

// 프로토타입의 로그인 표시 — 로그아웃 · 탈퇴 뒤 브라우저 뒤로로 앱 안 화면에 다시 들어가지 못하게 한다 (wk-44)
// live 에서는 저장된 세션이 있을 때만 로그인 상태다
let loggedIn = API_LIVE ? hasSession() : true;
export const isLoggedIn = () => loggedIn;
export const setLoggedIn = (v: boolean) => {
  loggedIn = v;
  if (API_LIVE && !v) clearSession();
};
/** 로그인 없이 열 수 있는 화면 */
export const PUBLIC_SCREENS = new Set(["start", "terms", "notice"]);

/** 마지막으로 본 주간 계획 보기(주 · 월) — 탭 [주간 계획] 이 그 보기로 돌아온다 (wk-37) */
let lastPlanView: "week" | "month" = "week";
export const getLastPlanView = () => lastPlanView;
export const setLastPlanView = (v: "week" | "month") => {
  lastPlanView = v;
};
