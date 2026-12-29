import {useEffect, useId, useMemo, useRef, useState} from "react";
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
// Even a short sequence (e.g. weekdays) needs room for a fast fling.
// Buffer whole cycles so the logical index is always physicalRow % count.
const BUFFER_ROWS = 60;
const IDLE_MS = 160;

// Only the text moves between the 45px and 57px type scales. The native
// scroll-snap targets stay the same size throughout a gesture.
function paintRows(list: HTMLDivElement, position: number, previous: number) {
  const start = Math.floor(position);
  const prior = Math.floor(previous);
  for (const i of [prior, prior + 1]) {
    if (i === start || i === start + 1) continue;
    const row = list.children[i]?.firstElementChild as HTMLElement | undefined;
    row?.style.removeProperty("--wheel-scale");
    row?.removeAttribute("data-active");
  }
  for (const i of [start, start + 1]) {
    const row = list.children[i]?.firstElementChild as HTMLElement | undefined;
    if (!row) continue;
    const distance = Math.abs(position - i);
    row.style.setProperty("--wheel-scale", String(1 - (12 / 57) * distance));
    row.toggleAttribute("data-active", i === Math.round(position));
  }
}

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
  const [scrolling, setScrolling] = useState(false);
  const count = values.length;
  const offset = loop && count > 1 ? Math.ceil(BUFFER_ROWS / count) * count : 0;
  const index = Math.max(0, values.indexOf(value));
  const center = offset + index;
  const list = useRef<HTMLDivElement>(null);
  const position = useRef(center);
  const idle = useRef<number | undefined>(undefined);

  // Keep the complete subtree stable while the value changes. Both time
  // fields can re-render without rebuilding all of the other wheel's labels.
  const rows = useMemo(
    () => (
      <div ref={list} aria-hidden>
        {Array.from({length: count + 2 * offset}, (_, i) => (
          <div
            key={i}
            data-option={i % count}
            className="flex snap-center items-center justify-center px-2"
            style={{height: ROW}}>
            <span className="text-display-large text-outline [scale:var(--wheel-scale,0.78947)] data-active:font-bold data-active:text-on-surface group-focus-visible:data-active:text-primary motion-reduce:[scale:0.78947] motion-reduce:data-active:[scale:1]">
              {format(values[i % count])}
            </span>
          </div>
        ))}
      </div>
    ),
    [count, offset, values, format],
  );

  useIsomorphicLayoutEffect(() => {
    const root = field.current;
    if (!root || !list.current || scrolling) return;
    if (root.scrollTop !== center * ROW) root.scrollTop = center * ROW;
    paintRows(list.current, center, position.current);
    position.current = center;
  }, [scrolling, center, rows]);

  useEffect(() => () => window.clearTimeout(idle.current), []);
  const settle = () => {
    window.clearTimeout(idle.current);
    setScrolling(false);
  };

  const select = (option: number) => {
    settle();
    const next = values[loop ? (option + count) % count : option];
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
      onClick={(event) => {
        if (disabled || !(event.target instanceof Element)) return;
        const option = event.target.closest<HTMLElement>("[data-option]");
        if (!option) return;
        event.currentTarget.focus({preventScroll: true});
        select(Number(option.dataset.option));
      }}
      onScrollEnd={settle}
      onScroll={(event) => {
        const root = event.currentTarget;
        if (disabled || !list.current) return;
        // Older engines lack scrollend. Restart the fallback on *every*
        // scroll event, including movement inside the same row.
        if (!("onscrollend" in root)) {
          window.clearTimeout(idle.current);
          idle.current = window.setTimeout(settle, IDLE_MS);
        }
        const last = count + 2 * offset - 1;
        let next = Math.max(0, Math.min(root.scrollTop / ROW, last));
        // An unusually long continuous scroll can consume even the buffer.
        // At the physical endpoint there is no remaining momentum to cancel.
        if (offset && (next === 0 || next === last)) {
          next = offset + (next % count);
          root.scrollTop = next * ROW;
        }
        const before = position.current;
        if (next === before) return;
        paintRows(list.current, next, before);
        position.current = next;
        if (!scrolling) setScrolling(true);
        const nearest = Math.round(next);
        if (nearest === Math.round(before)) return;
        // Commit immediately so OK always sees the last visible selection.
        const nextValue = values[nearest % count];
        if (nextValue !== value) onChange(nextValue);
      }}
      ref={field}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}>
      <div aria-hidden style={{height: `calc(50% - ${ROW / 2}px)`}} />
      {rows}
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
