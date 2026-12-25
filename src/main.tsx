import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@seed-design/css/all.css";
import "@fontsource-variable/nunito/index.css";
import "@fontsource/jua/korean-400.css";
import "@fontsource/jua/latin-400.css";
import "./styles/fonts.css";
import "./styles/brand.css";
import "./styles/theme.css";
import "./styles/goals.css";
import "./styles/app.css";
import "./styles/start.css";
import "./styles/motion.css";
import App from "./App.tsx";
import { API_LIVE } from "./lib/env.ts";
import { getJson } from "./lib/api.ts";
import { applyWeekRule } from "./lib/dates.ts";
import { hasSession } from "./lib/session.ts";

// msw 워커는 개발·캡처 모드(vite dev 서버)에서만 켠다
async function enableMocking() {
  if (!import.meta.env.DEV || API_LIVE) return;
  const { startMocking } = await import("./mocks/browser.ts");
  await startMocking();
}

// live: 첫 화면을 그리기 전에 서버의 주 시작 요일 규칙을 한 번 받아 적용 (실패해도 화면은 그린다 · 기본 월요일)
async function loadWeekRule() {
  if (!API_LIVE || !hasSession()) return;
  try {
    const me = await getJson<{ weekStart: "mon" | "sun"; weekStartPrev?: "mon" | "sun" | null; weekStartFrom?: string | null }>("/api/me");
    applyWeekRule(me);
  } catch {
    /* 기본값으로 진행 */
  }
}

enableMocking().then(loadWeekRule).then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
