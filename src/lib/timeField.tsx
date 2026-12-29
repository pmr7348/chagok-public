import { FieldButton, TimePicker, type TimePickerValue } from "@seed-design/react";
import { fmtTime } from "./timeFormat.ts";
import { GlyphIcon } from "../components/custom/GlyphIcon/index.tsx";

/** "HH:MM" 문자열(빈 문자열 = 시간 미정) ↔ TimePicker 값 {hour, minute} */
const pad = (n: number) => String(n).padStart(2, "0");
export const timeToValue = (s: string): TimePickerValue => {
  const [h, m] = s.split(":").map(Number);
  return { hour: Number.isFinite(h) ? h : 9, minute: Number.isFinite(m) ? m : 0 };
};
export const valueToTime = (v: TimePickerValue): string => `${pad(v.hour)}:${pad(v.minute)}`;
/** 처음 펼칠 때 휠이 가리키는 시각 */
const FIRST_TIME = "09:00";

/** 놓기 시트의 시간 지정 — 한 줄(라벨 + 현재 값 + chevron, SEED FieldButton)을 누르면 시트 본문 안에서 TimePicker 가 펼쳐진다 (rv-87 · rv-89) */
export function TimeField({
  open,
  onOpenChange,
  value,
  onChange,
  label,
  unsetLabel,
  clearLabel,
  testid,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** "HH:MM" 또는 "" (시간 미정) */
  value: string;
  onChange: (v: string) => void;
  /** 펼치는 줄의 라벨 */
  label: string;
  /** 값이 없을 때 보이는 말 · 되돌리는 글자 버튼 */
  unsetLabel: string;
  /** 시간을 비우는 글자 버튼의 말 — 없으면 unsetLabel */
  clearLabel?: string;
  testid: string;
}) {
  const toggle = () => {
    if (!open && !value) onChange(FIRST_TIME);
    onOpenChange(!open);
  };
  return (
    <div className="time-field" data-testid={testid}>
      <FieldButton.Root>
        <FieldButton.Control className="time-field-control">
          <FieldButton.Button type="button" aria-expanded={open} aria-labelledby={`${testid}-l ${testid}-v`} onClick={toggle} data-testid={`${testid}-toggle`} />
          <FieldButton.Value className="time-field-row">
            <span className="time-field-label" id={`${testid}-l`}>{label}</span>
            <span className="time-field-value num" id={`${testid}-v`} data-empty={!value}>{fmtTime(value) ?? unsetLabel}</span>
            <span className="time-field-chev" data-open={open}>
              <GlyphIcon name="next" size={20} />
            </span>
          </FieldButton.Value>
        </FieldButton.Control>
      </FieldButton.Root>
      {open ? (
        <div className="time-field-body">
          <TimePicker
            value={timeToValue(value || FIRST_TIME)}
            onValueChange={(v) => onChange(valueToTime(v))}
            minuteStep={10}
            locale="ko-KR"
            data-testid={`${testid}-picker`}
          />
          {value ? (
            <button type="button" className="time-field-unset" onClick={() => { onChange(""); onOpenChange(false); }} data-testid={`${testid}-unset`}>
              {clearLabel ?? unsetLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
