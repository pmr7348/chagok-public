import { useRef, useState, type ReactNode } from "react";
import { DatePicker, TextField } from "@seed-design/react";
import { dateShort, getWeekStartMode, range as rangeLabel } from "./dates.ts";
import { t } from "./content.ts";
import { Sheet } from "./sheet.tsx";
import { BrandActionButton } from "../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../components/custom/GlyphIcon/index.tsx";
import { TODAY } from "./dates.ts";

/** 입력 시트 초안 보관 — 뒤로 가기 · ESC · 바깥 누름으로 닫아도 같은 대상을 다시 열면 입력값을 그대로 둔다.
 *  저장 성공(clear)일 때만 비워진다 (rv-19) */
export function useDraftKeep() {
  const kept = useRef<string | null>(null);
  return {
    /** 같은 대상의 보관된 초안이 있으면 true — 다시 열 때 초기화하지 않는다 */
    has: (key: string) => kept.current === key,
    dismiss: (key: string) => {
      kept.current = key;
    },
    clear: () => {
      kept.current = null;
    },
  };
}

export type Period = { start: string | null; end: string | null };
export type CalendarKeys = { title: string; start: string; end: string; done: string };

const toPicker = (d: string) => ({ year: Number(d.slice(0, 4)), month: Number(d.slice(5, 7)), day: Number(d.slice(8, 10)) });
const fromPicker = (d: { year: number; month: number; day: number }) => `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;

/** 기간 필드 — 누르면 기간 달력(period-calendar 시트)이 열린다 */
export function PeriodField({
  label,
  placeholder,
  period,
  onChange,
  keys,
  fieldTestid,
  futureOnly = false,
}: {
  label: string;
  placeholder: string;
  period: Period;
  onChange: (p: Period) => void;
  keys: CalendarKeys;
  fieldTestid: string;
  /** 새로 시작하는 기간은 시작일을 오늘부터 고른다 (지난 날은 눌러도 막힘 + 이유 한 줄) */
  futureOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Period>(period);
  return (
    <>
      <div className="field">
        <span className="field-label">{label}</span>
        <button type="button" className="field-btn" data-testid={fieldTestid} onClick={() => { setDraft(period); setOpen(true); }}>
          <span data-empty={!period.start || !period.end}>{period.start && period.end ? rangeLabel(period.start, period.end) : placeholder}</span>
          <GlyphIcon name="next" size={20} />
        </button>
      </div>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        testid="period-calendar"
        tall
        title={keys.title}
        footer={
          <>
          {!draft.start || !draft.end ? <p className="reason" data-testid="disabled-reason">{t("common.reason.period-incomplete")}</p> : null}
          <BrandActionButton
            size="large"
            disabled={!draft.start || !draft.end}
            onClick={() => {
              onChange(draft);
              setOpen(false);
            }}
            data-testid="period-done-button"
          >
            {keys.done}
          </BrandActionButton>
          </>
        }
      >
        <div className="period-sum">
          <span>
            <small>{keys.start}</small>
            <b className={draft.start ? "num" : undefined}>{draft.start ? dateShort(draft.start) : t("common.period.start-placeholder")}</b>
          </span>
          <span>
            <small>{keys.end}</small>
            <b className={draft.end ? "num" : undefined}>{draft.end ? dateShort(draft.end) : t("common.period.end-placeholder")}</b>
          </span>
        </div>
        {futureOnly ? <p className="reason" data-testid="past-start-reason">{t("common.reason.past-start")}</p> : null}
        <DatePicker
          selectionMode="range"
          locale="ko-KR"
          weekStartsOn={getWeekStartMode() === "sun" ? 0 : 1}
          constraints={futureOnly ? [(d) => fromPicker(d) >= TODAY] : undefined}
          today={toPicker(TODAY)}
          defaultViewDate={toPicker(draft.start ?? TODAY)}
          value={draft.start ? { start: toPicker(draft.start), end: draft.end ? toPicker(draft.end) : undefined } : undefined}
          onValueChange={(v) => setDraft({ start: fromPicker(v.start), end: v.end ? fromPicker(v.end) : null })}
        />
      </Sheet>
    </>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  testid,
  onEnter,
  autoFocus = false,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  testid: string;
  /** Enter 로 바로 추가 · 저장하는 입력 (한글 입력 중 조합 Enter 는 제외) */
  onEnter?: () => void;
  /** 열릴 때 바로 포커스 (예: 「직접 입력할게요」를 누르면 입력창이 열리고 포커스된다) */
  autoFocus?: boolean;
}) {
  return (
    <label className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <TextField.Root>
        <TextField.Input value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing && onEnter) { e.preventDefault(); onEnter(); } }} placeholder={placeholder} aria-label={label ?? placeholder} data-testid={testid} autoFocus={autoFocus} />
      </TextField.Root>
    </label>
  );
}

/** 입력 시트 — 저장하지 못하면 시트 안에 오류 한 줄(form-save-error)을 두고 입력값은 그대로 */
export function FormSheet({
  open,
  onOpenChange,
  testid,
  title,
  saveLabel,
  onSave,
  saveTestid,
  saving,
  saved,
  errorText,
  errorTestid,
  disabled,
  disabledReason,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  testid: string;
  title: string;
  saveLabel: string;
  onSave: () => void;
  saveTestid: string;
  saving?: boolean;
  /** 저장 성공 — 버튼의 회전이 사라지고 체크가 그려진다 (#14) */
  saved?: boolean;
  errorText?: string | null;
  errorTestid: string;
  disabled?: boolean;
  /** 저장이 막힌 이유 한 줄 (버튼 바로 위) */
  disabledReason?: string;
  children: ReactNode;
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      testid={testid}
      title={title}
      form
      footer={
        <>
          {errorText ? (
            <p className="form-error" role="alert" data-testid={errorTestid}>
              <GlyphIcon name="warn" size={20} />
              {errorText}
            </p>
          ) : null}
          {disabled && disabledReason ? <p className="reason" data-testid="disabled-reason">{disabledReason}</p> : null}
          <BrandActionButton size="large" loading={saving} status={saved ? "success" : undefined} disabled={disabled} onClick={onSave} data-testid={saveTestid}>
            {saveLabel}
          </BrandActionButton>
        </>
      }
    >
      <div className="form-fields">{children}</div>
    </Sheet>
  );
}

export const cancelLabel = () => t("common.action.cancel");
