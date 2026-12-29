import {ReactNode, useEffect, useRef, useState} from "react";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {InputOutlined} from "../text-field/InputOutlined";
import {
  formatShort,
  parseDate,
  dateHint,
} from "@material-expressive/core/dates";

export const calendarIcon = (
  <svg aria-hidden className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z" />
  </svg>
);
export const editIcon = (
  <svg aria-hidden className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
  </svg>
);

interface DateInputProps {
  commitOnBlur?: boolean;
  calendarOpen?: boolean;
  error?: boolean;
  errorText?: ReactNode;
  invalidDate: string;
  label: string;
  locale?: string;
  min?: Date | null;
  max?: Date | null;
  onChange: (date: Date | null) => void;
  onInvalidChange: (invalid: boolean) => void;
  placeholder?: string;
  rightElement?: ReactNode;
  supportingText?: ReactNode;
  value: Date | null;
}

// Raw text stays unmasked until Enter/blur. Dialogs draft changes immediately,
// while a docked field emits only on explicit commit or leaving the input.
export function DateInput({
  commitOnBlur,
  calendarOpen,
  error,
  errorText,
  invalidDate,
  label,
  locale,
  min,
  max,
  onChange,
  onInvalidChange,
  placeholder,
  rightElement,
  supportingText,
  value,
}: DateInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  useIsomorphicLayoutEffect(() => {
    if (!commitOnBlur) return;
    // A form can validate while the docked field still has focus. Keep the
    // visible error deferred until Enter or blur, but validate the draft now.
    const bad = text !== null && parseDate(text, locale, min, max) === undefined;
    input.current?.setCustomValidity(bad ? invalidDate : "");
  }, [commitOnBlur, text, locale, min, max, invalidDate]);

  useEffect(() => {
    // Opening the docked calendar replaces any unfinished text edit.
    if (!calendarOpen) return;
    setText(null);
    setInvalid(false);
    onInvalidChange(false);
  }, [calendarOpen, onInvalidChange]);
  const hint = placeholder || dateHint(locale);
  const parse = (raw: string, commit: boolean) => {
    const next = parseDate(raw, locale, min, max);
    const bad = next === undefined;
    setInvalid(bad);
    onInvalidChange(bad);
    const emit = commitOnBlur ? commit : !commit;
    if (next !== undefined && emit) onChange(next);
    if (commit && !bad) setText(null);
  };
  const finish = () => {
    if (text !== null) parse(text, true);
  };
  return (
    <InputOutlined
      ref={input}
      label={label}
      error={invalid || error}
      errorText={invalid ? invalidDate : errorText}
      onBlur={finish}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);
        if (!commitOnBlur || invalid) parse(raw, false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish();
        }
      }}
      placeholder={hint}
      supportingText={supportingText ?? hint}
      rightElement={rightElement}
      value={text ?? formatShort(value, locale)}
    />
  );
}
