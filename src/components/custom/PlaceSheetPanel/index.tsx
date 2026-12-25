import { useState, type ReactNode } from "react";
import { t } from "../../../lib/content.ts";
import { BrandActionButton } from "../BrandActionButton/index.tsx";
import { GlyphIcon } from "../GlyphIcon/index.tsx";
import { TimeField } from "../../../lib/timeField.tsx";

/** tablet 의 놓기 · 수정 시트 — 트레이 칸 안에서 트레이와 바꿔 열린다 (격자 폭은 그대로). 요일은 격자 열 머리를 탭해 고른다 */
export function PlaceSheetPanel({
  mode,
  title,
  summary,
  timeToggleLabel,
  timeUnsetLabel,
  confirmLabel,
  moveLabel,
  unplaceLabel,
  unplaceHint,
  reason,
  note,
  timeState,
  onConfirm,
  onUnplace,
  confirmDisabled,
  unplaceDisabled,
  onClose,
  testid,
  children,
}: {
  mode: "place" | "edit";
  title: string;
  summary?: string;
  timeToggleLabel?: string;
  /** 시간 미정 — 값이 비었을 때 보이는 말 · 되돌리는 글자 버튼 */
  timeUnsetLabel?: string;
  confirmLabel?: string;
  moveLabel?: string;
  unplaceLabel?: string;
  unplaceHint?: string;
  /** 비활성(또는 막힌 선택)인 이유 한 줄 */
  reason?: string;
  /** 항상 보이는 안내 한 줄 (예: 지난 날에는 놓을 수 없어요) — reason 과 따로 */
  note?: string;
  /** 시간 입력을 부모가 들고 있으면(닫았다 다시 열어도 유지) 여기로 넘긴다 */
  timeState?: { open: boolean; value: string; setOpen: (o: boolean) => void; setValue: (v: string) => void };
  onConfirm?: (time: string | null) => void;
  onUnplace?: () => void;
  confirmDisabled?: boolean;
  unplaceDisabled?: boolean;
  /** 놓기를 그만두고 트레이로 돌아간다 (닫기 · ESC) */
  onClose?: () => void;
  testid: string;
  children?: ReactNode;
}) {
  const [ownOpen, setOwnOpen] = useState(false);
  const [ownTime, setOwnTime] = useState("");
  const timeOpen = timeState ? timeState.open : ownOpen;
  const setTimeOpen = (f: (v: boolean) => boolean) => (timeState ? timeState.setOpen(f(timeState.open)) : setOwnOpen(f));
  const time = timeState ? timeState.value : ownTime;
  const setTime = timeState ? timeState.setValue : setOwnTime;
  return (
    <section className="place-panel panel" data-testid={testid} aria-label={title}>
      <div className="pp-head">
        <h2 className="pp-title">{title}</h2>
        {onClose ? (
          <button type="button" className="icon-btn" aria-label={t("common.action.close")} onClick={onClose} data-testid="sheet-close-button">
            <GlyphIcon name="close" size={20} />
          </button>
        ) : null}
      </div>
      {mode === "place" ? (
        <>
          {summary ? <p className="pp-sum num">{summary}</p> : null}
          {timeToggleLabel ? (
            <>
              <TimeField open={timeOpen} onOpenChange={(o) => setTimeOpen(() => o)} value={time} onChange={setTime} label={timeToggleLabel} unsetLabel={timeUnsetLabel ?? ""} testid="place-time" />
            </>
          ) : null}
          {children}
          {note ? <p className="reason" data-testid="place-note">{note}</p> : null}
          {reason ? <p className="reason" data-testid="disabled-reason">{reason}</p> : null}
          <BrandActionButton size="medium" disabled={confirmDisabled} onClick={() => onConfirm?.(time || null)} data-testid="place-confirm-button">
            {confirmLabel}
          </BrandActionButton>
        </>
      ) : (
        <>
          {moveLabel ? <p className="pp-sum">{moveLabel}</p> : null}
          {children}
          {reason ? <p className="reason">{reason}</p> : null}
          <button type="button" className="pp-unplace" onClick={onUnplace} disabled={unplaceDisabled} data-testid="unplace-button">
            <strong>{unplaceLabel}</strong>
            <span>{unplaceHint}</span>
          </button>
        </>
      )}
    </section>
  );
}
