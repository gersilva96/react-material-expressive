import {useEffect, useId, useRef, useState} from "react";
import {cn} from "../../utils/helpers";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {IconButton} from "../button/IconButton";

export const keyboardIcon = (
  <svg aria-hidden className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z" />
  </svg>
);

const scrollIcon = (
  <svg
    aria-hidden
    className="h-6 w-6 fill-none stroke-current"
    strokeWidth={2}
    viewBox="0 0 24 24">
    <path d="m7 8 5-5 5 5M7 16l5 5 5-5M12 3v18" />
  </svg>
);

export function ModeToggle({
  disabled,
  input,
  labels,
  onToggle,
}: {
  disabled?: boolean;
  input: boolean;
  labels: {switchToInput: string; switchToScroll: string};
  onToggle: () => void;
}) {
  return (
    <IconButton
      aria-label={input ? labels.switchToScroll : labels.switchToInput}
      disabled={disabled}
      icon={input ? scrollIcon : keyboardIcon}
      onClick={onToggle}
      variant="standard"
    />
  );
}

interface FieldProps<T> {
  className: string;
  disabled?: boolean;
  label: string;
  onChange: (value: T) => void;
  value: T;
  values: readonly T[];
  format: (value: T) => string;
}

const ROW = 64;

// Native scrolling provides touch momentum, wheel/trackpad support and snapping.
// For looping fields, re-center on the middle copy when scrolling settles.
export function Wheel<T extends number | string>({
  className,
  disabled,
  format,
  label,
  loop,
  onChange,
  onEdit,
  value,
  values,
}: FieldProps<T> & {loop?: boolean; onEdit: () => void}) {
  const field = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const count = values.length;
  const offset = loop && count > 1 ? count : 0;
  const index = Math.max(0, values.indexOf(value));
  const center = offset + index;

  useIsomorphicLayoutEffect(() => {
    if (field.current && preview === null)
      field.current.scrollTop = center * ROW;
  }, [preview, center]);

  useEffect(() => {
    if (preview === null) return;
    const timeout = window.setTimeout(() => setPreview(null), 120);
    return () => window.clearTimeout(timeout);
  }, [preview]);

  const select = (position: number) => {
    setPreview(null);
    const next = values[loop ? (position + count) % count : position];
    if (next !== undefined && next !== value) onChange(next);
  };
  const numeric =
    typeof values[0] === "number" &&
    values.every((v, i) => i === 0 || v > values[i - 1]);
  return (
    <div
      aria-disabled={disabled || undefined}
      aria-label={label}
      aria-valuemax={numeric ? Number(values[count - 1]) : count}
      aria-valuemin={numeric ? Number(values[0]) : 1}
      aria-valuenow={numeric ? Number(values[index]) : index + 1}
      aria-valuetext={format(values[index])}
      className={cn(
        "group snap-y snap-mandatory rounded-large bg-surface-container-lowest text-center tabular-nums outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary [&::-webkit-scrollbar]:hidden",
        disabled
          ? "overflow-hidden opacity-38"
          : "cursor-pointer overflow-y-auto overscroll-contain",
        className,
      )}
      onKeyDown={(event) => {
        if (disabled) return;
        switch (event.key) {
          case "ArrowDown":
            select(index + 1);
            break;
          case "ArrowUp":
            select(index - 1);
            break;
          case "Home":
            select(0);
            break;
          case "End":
            select(count - 1);
            break;
          case "Enter":
          case " ":
            onEdit();
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
      onScroll={(event) => {
        if (disabled) return;
        const next = Math.max(
          0,
          Math.min(
            Math.round(event.currentTarget.scrollTop / ROW),
            count + 2 * offset - 1,
          ),
        );
        if (next === (preview ?? center)) return;
        setPreview(next);
        // Commit immediately so OK always sees the last visible selection.
        const nextValue = values[next % count];
        if (nextValue !== value) onChange(nextValue);
      }}
      ref={field}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}>
      <div aria-hidden style={{height: `calc(50% - ${ROW / 2}px)`}} />
      {Array.from({length: count + 2 * offset}, (_, i) => {
        const selected = i === (preview ?? center);
        return (
          <div
            aria-hidden
            className={cn(
              "flex snap-center items-center justify-center px-2 transition-colors motion-reduce:transition-none",
              selected
                ? "text-display-large font-bold text-on-surface group-focus-visible:text-primary"
                : "text-display-medium text-outline",
            )}
            key={i}
            onClick={() => {
              if (disabled) return;
              field.current?.focus({preventScroll: true});
              select(i % count);
            }}
            style={{height: ROW}}>
            {format(values[i % count])}
          </div>
        );
      })}
      <div aria-hidden style={{height: `calc(50% - ${ROW / 2}px)`}} />
    </div>
  );
}

export function FieldInput<T extends number | string>({
  className,
  disabled,
  digits,
  error,
  format,
  label,
  onChange,
  onCommit,
  onInvalidChange,
  value,
  values,
}: FieldProps<T> & {
  digits?: number;
  error: string;
  onCommit: () => void;
  onInvalidChange?: (invalid: boolean) => void;
}) {
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const numeric = typeof value === "number";
  const find = (text: string) =>
    values.find((option) =>
      numeric
        ? (digits
            ? /^\d+$/.test(text) && text.length <= digits
            : /^-?\d+(?:\.\d+)?$/.test(text)) && Number(text) === option
        : String(option).toLowerCase() === text.toLowerCase(),
    );
  const invalid = draft !== null && find(draft) === undefined;
  const completion = useRef<number | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (completion.current !== null && draft !== null) {
      input.current?.setSelectionRange(completion.current, draft.length);
      completion.current = null;
    }
  }, [draft]);
  return (
    <div className="relative">
      <input
        aria-describedby={invalid ? errorId : undefined}
        aria-invalid={invalid || undefined}
        aria-label={label}
        autoComplete="off"
        className={cn(
          "block w-0 rounded-large bg-surface-container-lowest text-center text-display-large font-bold tabular-nums outline-none focus:-outline-offset-2 focus:outline-2 focus:outline-solid disabled:opacity-38",
          invalid
            ? "text-error outline-2 -outline-offset-2 outline-error"
            : "text-on-surface focus:text-primary focus:outline-primary",
          className,
        )}
        disabled={disabled}
        inputMode={digits ? "numeric" : numeric ? "decimal" : "text"}
        maxLength={digits}
        onBlur={() => {
          if (!invalid) setDraft(null);
        }}
        onChange={(event) => {
          let text = event.target.value;
          if (!numeric && text.length === 1) {
            const match = values.find((v) =>
              String(v).toLowerCase().startsWith(text.toLowerCase()),
            );
            if (match !== undefined) {
              completion.current = text.length;
              text = String(match);
            }
          }
          setDraft(text);
          const next = find(text);
          onInvalidChange?.(next === undefined);
          if (next !== undefined && next !== value) onChange(next);
        }}
        onFocus={(event) => event.currentTarget.select()}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            if (!invalid) onCommit();
          }
        }}
        ref={input}
        value={draft ?? format(value)}
      />
      {invalid && (
        <span
          className="block text-body-small text-error"
          id={errorId}
          role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
