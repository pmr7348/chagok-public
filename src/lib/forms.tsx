import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionButton, DatePicker, InlineBanner, TextField } from "@seed-design/react";
import { dateShort, getWeekStartMode, range as rangeLabel } from "./dates.ts";
import { t } from "./content.ts";
import { Sheet } from "./sheet.tsx";
import { BrandActionButton } from "../components/custom/BrandActionButton/index.tsx";
import { GlyphIcon } from "../components/custom/GlyphIcon/index.tsx";
import { RowCollapse } from "../components/custom/RowCollapse/index.tsx";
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

/** 모든 이름 칸의 최대 글자 수 (데이터베이스와 같은 값 · QA C-06) */
export const NAME_MAX = 60;
const segmenter = new Intl.Segmenter();
/** 50자(최대 − 10)부터 「n/60」 — 그 전에는 아무것도 그리지 않는다 (design-rules 26.7) */
export const showsNameCount = (value: string, max: number = NAME_MAX) => nameLength(value) >= max - 10;
/** 글자 수는 서버(데이터베이스 char_length · Worker)와 같은 코드포인트로 센다 */
export const nameLength = (value: string) => [...value].length;
/** 최대를 넘는 부분을 자른다 — 결합 이모지가 중간에서 깨지지 않게 글자(grapheme) 경계에서 */
export function clampName(value: string, max: number = NAME_MAX) {
  if (nameLength(value) <= max) return value;
  let out = "";
  let n = 0;
  for (const { segment } of segmenter.segment(value)) {
    n += nameLength(segment);
    if (n > max) break;
    out += segment;
  }
  return out;
}
export function NameCount({ value, max = NAME_MAX }: { value: string; max?: number }) {
  if (!showsNameCount(value, max)) return null;
  const n = nameLength(value);
  return (
    <span className="name-count num" data-full={n >= max} data-testid="name-count">
      <span aria-hidden="true">{t("common.name-count.label", { n, max })}</span>
      <span className="visually-hidden">{t("common.name-count.aria", { n, max })}</span>
    </span>
  );
}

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
  min,
  max,
  endFromToday = false,
}: {
  label: string;
  placeholder: string;
  period: Period;
  onChange: (p: Period) => void;
  keys: CalendarKeys;
  fieldTestid: string;
  /** 새로 시작하는 기간은 시작일을 오늘부터 고른다 (지난 날은 눌러도 막힘 + 이유 한 줄) */
  futureOnly?: boolean;
  /** 상위 기간 — 이 밖의 날은 고를 수 없다 (세부목표 = 주요목표 기간 · 체크리스트 = 세부목표 기간) */
  min?: string;
  max?: string;
  /** 시작일은 지난 날도 되지만 목표일은 오늘부터 (목표 수정 · QA C-12) */
  endFromToday?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Period>(period);
  const within = !!min || !!max;
  const endPast = endFromToday && !!draft.end && draft.end < TODAY;
  const outside = (!!min && !!draft.start && draft.start < min) || (!!max && !!draft.end && draft.end > max);
  const footReason = !draft.start || !draft.end ? t("common.reason.period-incomplete") : endPast ? t("common.reason.past-end") : outside ? t("common.reason.period-within") : null;
  const allowed = (date: string) =>
    (!futureOnly || date >= TODAY) &&
    (!min || date >= min) &&
    (!max || date <= max) &&
    // 목표일을 고르는 중(시작일만 있음)에는 시작일 뒤의 지난 날을 막는다
    (!endFromToday || !draft.start || !!draft.end || date < draft.start || date >= TODAY);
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
        form
        title={keys.title}
        footer={
          <>
          <p className="reason reason-slot" data-testid={footReason ? "disabled-reason" : undefined}>{footReason}</p>
          <BrandActionButton
            size="large"
            disabled={!!footReason}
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
          constraints={futureOnly || within || endFromToday ? [(d) => allowed(fromPicker(d))] : undefined}
          today={toPicker(TODAY)}
          defaultViewDate={toPicker(draft.start ?? (min && min > TODAY ? min : max && max < TODAY ? max : TODAY))}
          value={draft.start ? { start: toPicker(draft.start), end: draft.end ? toPicker(draft.end) : undefined } : undefined}
          onValueChange={(v) => setDraft({ start: fromPicker(v.start), end: v.end ? fromPicker(v.end) : null })}
        />
        {within ? <p className="reason" data-testid="period-within-reason">{t("common.reason.period-within")}</p> : null}
        {endFromToday ? <p className="reason" data-testid="past-end-reason">{t("common.reason.past-end")}</p> : null}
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
  const textFieldRootProps = { value, onValueChange: (v: string) => onChange(clampName(v)) };
  return (
    <label className="field">
      {label ? (
        <span className="field-label field-label-row">
          {label}
          <NameCount value={value} />
        </span>
      ) : null}
      <TextField.Root {...textFieldRootProps}>
        <TextField.Input onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing && onEnter) { e.preventDefault(); onEnter(); } }} placeholder={placeholder} aria-label={label ?? placeholder} data-testid={testid} autoFocus={autoFocus} />
        {!label && showsNameCount(value) ? (
          <TextField.SuffixText>
            <NameCount value={value} />
          </TextField.SuffixText>
        ) : null}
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
  notice,
  onRevert,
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
  /** 저장하면 함께 바뀌는 것을 알리는 한 줄 (이유 줄 위) */
  notice?: string | null;
  /** 되살린 초안이 저장된 값과 다를 때만 준다 — 「저장하지 않은 내용이에요 [원래대로]」 (QA C-15) */
  onRevert?: (() => void) | null;
  children: ReactNode;
}) {
  const reason = disabled && disabledReason ? disabledReason : null;
  const errorRef = useRef<HTMLParagraphElement>(null);
  // 오류 상자는 본문 맨 끝 — 나타나면 보이는 곳으로 (입력칸 · 버튼과 겹치지 않는다 · C-10)
  useEffect(() => {
    if (errorText) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [errorText]);
  // 안내 줄은 되돌린 뒤 접혀 사라진다
  const [banner, setBanner] = useState(false);
  useEffect(() => {
    if (onRevert) setBanner(true);
    if (!open) setBanner(false);
  }, [open, !onRevert]);
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      testid={testid}
      title={title}
      form
      footer={
        <>
          {notice ? <p className="reason" data-testid="form-notice">{notice}</p> : null}
          <p className="reason reason-slot" data-testid={reason ? "disabled-reason" : undefined}>{reason}</p>
          <BrandActionButton size="large" loading={saving} status={saved ? "success" : undefined} disabled={disabled} onClick={onSave} data-testid={saveTestid}>
            {saveLabel}
          </BrandActionButton>
        </>
      }
    >
      <div className="form-body">
        {banner ? (
          <RowCollapse present={!!onRevert} onExited={() => setBanner(false)}>
            <InlineBanner.Root variant="neutralWeak" className="draft-banner" data-testid="draft-restore-banner">
              <InlineBanner.Content>
                <InlineBanner.Description>{t("common.draft.note")}</InlineBanner.Description>
              </InlineBanner.Content>
              <ActionButton variant="ghost" size="small" className="draft-revert" onClick={() => onRevert?.()} data-testid="draft-revert-button">
                {t("common.draft.revert")}
              </ActionButton>
            </InlineBanner.Root>
          </RowCollapse>
        ) : null}
        <div className="form-fields">{children}</div>
        {errorText ? (
          <p className="form-error" role="alert" data-testid={errorTestid} ref={errorRef}>
            <GlyphIcon name="warn" size={20} />
            {errorText}
          </p>
        ) : null}
      </div>
    </Sheet>
  );
}

export const cancelLabel = () => t("common.action.cancel");
