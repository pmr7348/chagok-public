import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pushSheetEntry } from "./router.tsx";
import { ResponsiveDialog } from "@seed-design/react";

/** 안내 문장을 문장 끝(마침표) 기준으로 줄을 나눠 그린다 — 「이번 주」 같은 고정 용어가 줄 중간에서 쪼개지지 않게 */
function DescriptionLines({ text }: { text: string }) {
  const lines = text.split(/(?<=\.)\s+/).filter(Boolean);
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className="sheet-desc-line">{l}</span>
      ))}
    </>
  );
}

/** 「 · 」로 이어진 덩어리 안내 — 덩어리(라벨+숫자)는 줄 중간에서 끊기지 않고, 줄바꿈이 생긴 자리의 가운뎃점은 숨긴다 */
const DOT = " ·";
function CountsLine({ text }: { text: string }) {
  const parts = text.split(" · ");
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fix = () => {
      const segs = Array.from(root.querySelectorAll<HTMLElement>("[data-seg]"));
      segs.forEach((s, i) => {
        const dot = s.querySelector<HTMLElement>("[data-dot]");
        const next = segs[i + 1];
        if (dot && next) dot.style.visibility = next.offsetTop !== s.offsetTop ? "hidden" : "";
      });
    };
    fix();
    const ro = new ResizeObserver(fix);
    ro.observe(root);
    return () => ro.disconnect();
  }, [text]);
  return (
    <span className="sheet-desc-line sheet-desc-counts" ref={ref}>
      {parts.map((p, i) => (
        <span key={i}>
          <span data-seg className="sheet-desc-seg">
            {p}
            {i < parts.length - 1 ? <span data-dot aria-hidden="true">{DOT}</span> : null}
          </span>
          {i < parts.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** iOS(Safari 포함) 여부 — SEED 시트의 키보드 보정은 iOS 에서만 필요하다 */
function isIOSDevice() {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.platform) || (/^Mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1);
}
/** rv-148 · rv-151 — SEED 시트는 시각 뷰포트가 레이아웃 뷰포트보다 60px 넘게 작으면 「키보드가 열렸다」고 보고 시트를 그만큼 위로 띄운다(입력칸 포커스가 없어도).
 *  안드로이드 크롬 · 네이버 · 카카오톡 인앱, 그리고 iOS 의 크롬(CriOS) · 카카오톡 · 네이버 인앱은 주소창 · 도구 막대가 나타나고 사라질 때도 같은 일이 생겨 시트 아래에 틈이 떴다.
 *  안드로이드는 viewport meta(interactive-widget=resizes-content)로 키보드가 뜨면 시트 기준 틀이 줄어 시트가 저절로 따라오므로 보정을 끈다.
 *  iOS 는 키보드가 기준 틀을 줄이지 않으므로 보정이 필요하지만, 「시트 안 입력칸에 포커스가 있는 동안」에만 켠다 — 도구 막대 변화로는 시트가 절대 들리지 않게. */
const IOS = isIOSDevice();
const TEXT_INPUT_TYPES = new Set(["button", "checkbox", "color", "file", "image", "radio", "range", "reset", "submit"]);
function isTextInput(el: EventTarget | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el instanceof HTMLInputElement) return !TEXT_INPUT_TYPES.has(el.type);
  return el instanceof HTMLTextAreaElement || el.isContentEditable;
}
/** 시트 안 입력칸에 포커스가 있는 동안 true (iOS 만). 포커스가 빠진 뒤 키보드가 내려가고 SEED 가 시트를 되돌릴 시간을 둔 다음 끈다 */
function useKeyboardReposition(open: boolean, testid: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!IOS || !open) {
      setOn(false);
      return;
    }
    let off: number | null = null;
    const inSheet = (t: EventTarget | null) => isTextInput(t) && !!(t as HTMLElement).closest(`[data-testid="${testid}"]`);
    const enable = () => {
      if (off !== null) window.clearTimeout(off);
      off = null;
      setOn(true);
    };
    const onIn = (e: Event) => { if (inSheet(e.target)) enable(); };
    const onOut = (e: Event) => {
      if (!inSheet(e.target)) return;
      if (off !== null) window.clearTimeout(off);
      off = window.setTimeout(() => { off = null; if (!inSheet(document.activeElement)) setOn(false); }, 800);
    };
    document.addEventListener("pointerdown", onIn, true);
    document.addEventListener("focusin", onIn, true);
    document.addEventListener("focusout", onOut, true);
    // 열릴 때 이미 포커스가 시트 안 입력칸에 있는 경우(autoFocus)
    const raf = window.requestAnimationFrame(() => { if (inSheet(document.activeElement)) enable(); });
    return () => {
      document.removeEventListener("pointerdown", onIn, true);
      document.removeEventListener("focusin", onIn, true);
      document.removeEventListener("focusout", onOut, true);
      window.cancelAnimationFrame(raf);
      if (off !== null) window.clearTimeout(off);
      setOn(false);
    };
  }, [open, testid]);
  return on;
}

/** 열려 있는 동안 페이지를 제자리에 고정 — 문서 높이가 화면 높이로 줄어 전체 페이지 캡처에서도 시트가 잘리지 않고,
 *  닫으면 스크롤 위치가 그대로 돌아온다 (rv-112) */
let lockCount = 0;
let lockedY = 0;
let shifted: HTMLElement | null = null;
function lockPage() {
  if (lockCount++ > 0) return;
  lockedY = window.scrollY;
  const b = document.body.style;
  b.position = "fixed";
  b.top = "0";
  b.left = "0";
  b.right = "0";
  // 화면 아래로 넘치는 부분은 잘라 문서 크기가 화면 크기와 같게 하고, 보고 있던 자리는 앱을 위로 밀어 그대로 둔다
  b.bottom = "0";
  b.overflow = "hidden";
  const root = document.getElementById("root");
  if (root) {
    root.style.height = "100%";
    root.style.overflow = "hidden";
    shifted = root.firstElementChild as HTMLElement | null;
    if (shifted) shifted.style.marginTop = `${-lockedY}px`;
  }
}
function unlockPage() {
  if (--lockCount > 0) return;
  const b = document.body.style;
  b.position = "";
  b.top = "";
  b.left = "";
  b.right = "";
  b.bottom = "";
  b.overflow = "";
  const root = document.getElementById("root");
  if (root) {
    root.style.height = "";
    root.style.overflow = "";
  }
  if (shifted) shifted.style.marginTop = "";
  shifted = null;
  window.scrollTo(0, lockedY);
}

/** 겹침 화면이 열려 있는 동안 페이지 고정 (Sheet 와 같은 규칙) */
export function usePageLock(open: boolean) {
  useLayoutEffect(() => {
    if (!open) return;
    lockPage();
    return unlockPage;
  }, [open]);
}

/** 시트를 닫고 쌓아 둔 기록 한 칸이 되감긴 뒤에 끝난다 — 닫자마자 다른 화면으로 옮길 때 지운 대상의 주소가 기록에 남지 않게 (QA C-23) */
export function closeThen(close: () => void): Promise<void> {
  return new Promise((done) => {
    let timer = 0;
    const finish = () => {
      window.removeEventListener("popstate", finish);
      window.clearTimeout(timer);
      done();
    };
    window.addEventListener("popstate", finish);
    timer = window.setTimeout(finish, 400);
    close();
  });
}

/** 겹침 화면 — mobile 은 아래 시트 · tablet 은 가운데 다이얼로그 (SEED ResponsiveDialog) */
export function Sheet({
  open,
  onOpenChange,
  testid,
  title,
  description,
  target,
  counts,
  children,
  footer,
  form = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testid: string;
  title: string;
  description?: string;
  /** 제목과 설명 사이에 두는 대상 줄 (삭제 확인의 목표 이름) */
  target?: ReactNode;
  /** 설명 아래 별도 줄에 그리는 「 · 」 이은 수치 안내 */
  counts?: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** 입력 폼 시트 — mobile 에서 입력칸 · 오류 상자 · 저장 버튼이 겹치지 않게 높이를 확보 */
  form?: boolean;
}) {
  // 열려 있는 동안 브라우저 기록 한 칸 — 뒤로 가기는 시트만 닫는다 (wk-58)
  const closeRef = useRef(onOpenChange);
  closeRef.current = onOpenChange;
  useEffect(() => {
    if (!open) return;
    return pushSheetEntry(() => closeRef.current(false));
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    lockPage();
    return unlockPage;
  }, [open]);
  const reposition = useKeyboardReposition(open, testid);
  return (
    <ResponsiveDialog.Root open={open} onOpenChange={onOpenChange} bottomSheetRootProps={{ repositionInputs: reposition }}>
      <ResponsiveDialog.Backdrop />
      <ResponsiveDialog.Positioner>
        <ResponsiveDialog.Content data-testid={testid} className={form ? "sheet sheet-form" : "sheet"}>
          <ResponsiveDialog.Header>
            <ResponsiveDialog.Title>{title}</ResponsiveDialog.Title>
            {target}
            {description || counts ? (
              <ResponsiveDialog.Description>
                {description ? <DescriptionLines text={description} /> : null}
                {counts ? <CountsLine text={counts} /> : null}
              </ResponsiveDialog.Description>
            ) : null}
          </ResponsiveDialog.Header>
          {children ? <ResponsiveDialog.Body className="sheet-body">{children}</ResponsiveDialog.Body> : null}
          {footer ? <ResponsiveDialog.Footer className="sheet-footer">{footer}</ResponsiveDialog.Footer> : null}
        </ResponsiveDialog.Content>
      </ResponsiveDialog.Positioner>
    </ResponsiveDialog.Root>
  );
}
