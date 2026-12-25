import { Suspense } from "react";
import { isScreen, screens, type ScreenId } from "./lib/screens.ts";
import { navigate, useLocation } from "./lib/router.tsx";
import { API_LIVE } from "./lib/env.ts";
import { PUBLIC_SCREENS, isLoggedIn } from "./lib/session.ts";
import { ToastHost } from "./lib/toast.tsx";
import { BreakpointProvider } from "@seed-design/react";
import { useEffect } from "react";
import { focusHeadingSoon } from "./lib/focus.ts";


// 화면은 prototype-builder 가 src/screens/{screen-id}/ 에 만들고 여기서 경로(/{screen-id})로 잇는다
export default function App() {
  const loc = useLocation();
  useEffect(() => {
    if (loc.path !== "/") return;
    // live: 로그인 안 한 첫 방문은 앱 밖 소개 페이지로 (전체 이동). 로그인했으면 오늘로. 데모는 그대로 시작 화면
    if (API_LIVE) {
      if (isLoggedIn()) navigate("/today", { replace: true });
      else location.replace("/intro/");
    } else navigate("/start", { replace: true });
  }, [loc.path]);
  const id: ScreenId = isScreen(loc.screen) ? loc.screen : "notice";
  const blocked = !isLoggedIn() && !PUBLIC_SCREENS.has(id);
  useEffect(() => {
    if (blocked) navigate("/start", { replace: true });
  }, [blocked]);
  // 화면을 옮기면 제목으로 초점을 옮긴다 — 키보드 · 화면 읽기 사용자가 처음부터 다시 훑지 않게 (wk-45)
  useEffect(() => focusHeadingSoon(), [loc.path]);
  if (blocked) return null;
  const Screen = screens[id].Screen;
  return (
    <BreakpointProvider>
      <ToastHost>
        <Suspense fallback={null}>
          <Screen key={`${id}${loc.params.get("state") ?? ""}`} />
        </Suspense>
      </ToastHost>
    </BreakpointProvider>
  );
}
