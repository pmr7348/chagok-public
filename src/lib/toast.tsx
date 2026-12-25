import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { Snackbar, useSnackbarAdapter } from "@seed-design/react";
import { t } from "./content.ts";

export type ToastOptions = {
  message: string;
  /** 오른쪽 행동 (예: 되돌리기 · 다시 시도) */
  action?: { label: string; onClick: () => void };
  testid: string;
  /** 같은 순간에 이미 떠 있는 토스트를 바로 바꾼다 */
  timeout?: number;
};

type Api = { show: (o: ToastOptions) => void; hide: () => void };

/** 화면 밖(router)에서 토스트를 닫는 길 — 토스트는 그 행동을 한 화면에서만 보인다 (wk-27) */
export const toastBus: { hide: () => void } = { hide: () => {} };
const Ctx = createContext<Api | null>(null);

function Provider({ children }: { children: ReactNode }) {
  const adapter = useSnackbarAdapter();
  const show = useCallback(
    (o: ToastOptions) => {
      adapter.create({
        timeout: o.timeout ?? 4000,
        strategy: "immediate",
        render: () => (
          <Snackbar.Root data-testid={o.testid} variant="default">
            <Snackbar.Content>
              <Snackbar.Message>{o.message}</Snackbar.Message>
              {o.action ? (
                <Snackbar.ActionButton
                  data-testid="toast-action-button"
                  onClick={() => {
                    o.action?.onClick();
                    adapter.dismiss();
                  }}
                >
                  {o.action.label}
                </Snackbar.ActionButton>
              ) : null}
            </Snackbar.Content>
          </Snackbar.Root>
        ),
      });
    },
    [adapter],
  );
  const api = useMemo(() => ({ show, hide: () => adapter.dismiss() }), [show, adapter]);
  toastBus.hide = api.hide;
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** 앱 맨 위에 한 번 — SEED Snackbar 영역 + 토스트 도우미 */
export function ToastHost({ children }: { children: ReactNode }) {
  return (
    <Snackbar.RootProvider>
      <Provider>{children}</Provider>
      <Snackbar.Region className="toast-region">
        <Snackbar.Renderer />
      </Snackbar.Region>
    </Snackbar.RootProvider>
  );
}

export function useToast(): Api & { saveFailed: (retry: () => void) => void } {
  const api = useContext(Ctx);
  if (!api) throw new Error("ToastHost 안에서만 쓴다");
  return {
    ...api,
    saveFailed: (retry) =>
      api.show({ message: t("common.toast.save-failed"), action: { label: t("common.action.retry"), onClick: retry }, testid: "save-failed-toast" }),
  };
}
