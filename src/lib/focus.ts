// 초점 도우미 — 화면이 바뀌거나 누른 자리가 사라졌을 때 초점이 body 로 떨어지지 않게 한다 (wk-45 · wk-59 · wk-60)
let lastInputKeyboard = false;
if (typeof window !== "undefined") {
  window.addEventListener(
    "keydown",
    (e) => {
      // 글자 없이 누른 보조 키(Shift · Ctrl · Alt · Meta)는 키보드로 옮겨 가는 입력이 아니다
      if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      lastInputKeyboard = true;
      // 마우스 · 프로그램 이동에서 숨겼던 제목 초점 테두리는 다음 키보드 입력부터 다시 보인다 (wk-59)
      document.querySelectorAll("[data-pointer-focus]").forEach((el) => el.removeAttribute("data-pointer-focus"));
    },
    true,
  );
  window.addEventListener("pointerdown", () => (lastInputKeyboard = false), true);
  // 초점이 어디로 가든(시트를 닫은 뒤 · 단계 제목 · 첫 진입) 마지막 입력이 키보드일 때만 테두리가 보인다 (rv-43 · rv-57)
  window.addEventListener(
    "focusin",
    (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.matches("button, a, [tabindex], [role='button']")) return;
      if (lastInputKeyboard) el.removeAttribute("data-pointer-focus");
      else el.setAttribute("data-pointer-focus", "");
    },
    true,
  );
}

const visible = (el: Element) => (el as HTMLElement).getClientRects().length > 0;

/** 지금 화면에 보이는 제목 — 본문 h1 · 없으면 mobile 머리 제목(.app-brand b). waitedBrand: 본문 h1 이 안 올 때 머리 제목으로 물러난다 */
export function findHeading(fallbackToBrand: boolean): HTMLElement | undefined {
  const h1s = [...document.querySelectorAll<HTMLElement>("main h1")];
  const brand = () => [...document.querySelectorAll<HTMLElement>("main .app-brand b")].find(visible);
  return h1s.find(visible) ?? (h1s.length || fallbackToBrand ? brand() : undefined);
}

/** el 에 초점 — 마지막 입력이 키보드일 때만 초점 테두리가 보인다 */
export function focusWithRing(el: HTMLElement) {
  el.setAttribute("tabindex", "-1");
  if (lastInputKeyboard) el.removeAttribute("data-pointer-focus");
  else el.setAttribute("data-pointer-focus", "");
  focusProgrammatic(el);
}

/** 프로그램이 옮기는 초점 — 마지막 입력이 키보드가 아니면 :focus-visible 이 켜지지 않게 브라우저에 알린다(focusVisible 옵션).
 *  제목 테두리는 :focus-visible 일 때만 그려지므로 마우스 · 터치에서는 보이지 않고 키보드에서는 그대로 보인다 */
function focusProgrammatic(el: HTMLElement) {
  el.focus({ preventScroll: true, focusVisible: lastInputKeyboard } as FocusOptions);
}

/** 스크린 리더용으로 프로그램이 옮기는 초점 — 입력 방식과 관계없이 테두리를 그리지 않는다. 사용자가 직접 Tab 으로 오는 초점은 그대로 보인다 */
export function focusQuiet(el: HTMLElement) {
  el.setAttribute("tabindex", "-1");
  el.setAttribute("data-prog-focus", "");
  el.addEventListener("blur", () => el.removeAttribute("data-prog-focus"), { once: true });
  focusProgrammatic(el);
}

const lost = () => {
  const a = document.activeElement;
  return a === document.body || a === null || !a.isConnected || !!a.closest("a, nav");
};

/** 제목이 나타나면 거기로 초점 — 초점이 갈 곳을 잃었을 때(body · 눌렀던 링크)만. 취소 함수를 돌려준다 */
export function focusHeadingSoon(): () => void {
  let n = 0;
  const timer = window.setInterval(() => {
    n += 1;
    const h = findHeading(n >= 4);
    if (h) {
      if (lost()) focusWithRing(h);
      window.clearInterval(timer);
    } else if (n > 15) window.clearInterval(timer);
  }, 100);
  return () => window.clearInterval(timer);
}

/** 선택자에 맞는 요소가 나타나면 초점 (겹침 화면을 닫은 뒤 연 요소로 돌아갈 때) */
export function focusSelectorSoon(selector: string) {
  let n = 0;
  const timer = window.setInterval(() => {
    n += 1;
    const el = document.querySelector<HTMLElement>(selector);
    if (el && visible(el)) {
      if (lost()) {
        if (!el.matches("button, a, [tabindex]")) el.setAttribute("tabindex", "-1");
        focusProgrammatic(el);
      }
      window.clearInterval(timer);
    } else if (n > 10) window.clearInterval(timer);
  }, 50);
}

/** 주 고르기에서 돌아온 돌아보기는 주 칩(week-select-button)으로 초점을 돌려준다 (flows 1g) */
export const returnFocus = { chip: false };
