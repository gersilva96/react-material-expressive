import {shallowRef, useId} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
import {
  WHEEL_ROW as ROW,
  wheelLayout,
  wheelIndex,
  wheelMotion,
  wheelScale,
  matchField,
  completeField,
} from "@material-expressive/core/scroll-field";
import {cn} from "../../utils/helpers";
import {IconButton} from "../button/IconButton";
export const keyboardIcon = (
  <svg aria-hidden="true" class="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z" />
  </svg>
);
const scrollIcon = (
  <svg
    aria-hidden="true"
    class="h-6 w-6 fill-none stroke-current"
    stroke-width={2}
    viewBox="0 0 24 24">
    <path d="m7 8 5-5 5 5M7 16l5 5 5-5M12 3v18" />
  </svg>
);
export const ModeToggle = defineControl<{
  disabled?: boolean;
  input: boolean;
  labels: {
    switchToInput: string;
    switchToScroll: string;
  };
  onToggle: () => void;
}>("ModeToggle", () => {
  return ({disabled, input, labels, onToggle}) => {
    return (
      <IconButton
        aria-label={input ? labels.switchToScroll : labels.switchToInput}
        disabled={disabled}
        icon={input ? scrollIcon : keyboardIcon}
        onClick={onToggle}
        variant="standard"
      />
    );
  };
});
interface FieldProps<T> {
  class: string;
  disabled?: boolean;
  label: string;
  onChange: {update(value: T): void}["update"];
  value: T;
  values: readonly T[];
  format: {label(value: T): string}["label"];
}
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
    row.style.setProperty("--wheel-scale", String(wheelScale(distance)));
    row.toggleAttribute("data-active", i === Math.round(position));
  }
}

// Native scrolling provides touch momentum, wheel/trackpad support and snapping.
// For looping fields, re-center on the middle copy when scrolling settles.
export const Wheel = defineControl<
  FieldProps<number | string> & {
    loop?: boolean;
    onEdit: () => void;
  }
>("Wheel", () => {
  const field = shallowRef<HTMLDivElement | null>(null);
  const readScrolling = useDraft<boolean>();
  const list = shallowRef<HTMLDivElement | null>(null);
  const position = shallowRef<number>();
  const idle = shallowRef<number | undefined>(undefined);
  const syncRows = useAfterPatch();
  const clearIdleTimer = useAfterPatch();
  return ({
    class: className,
    disabled,
    format,
    label,
    loop,
    onChange,
    onEdit,
    value,
    values,
  }) => {
    const [scrolling, setScrolling] = readScrolling(false);
    const count = values.length;
    const index = Math.max(0, values.indexOf(value));
    const {offset, center, rows: rowCount} = wheelLayout(count, index, loop);
    position.value ??= center;
    // Keep the complete subtree stable while the value changes. Both time
    // fields can re-render without rebuilding all of the other wheel's labels.
    const rows = (() => (
      <div ref={list} aria-hidden="true">
        {Array.from(
          {
            length: rowCount,
          },
          (_, i) => (
            <div
              key={i}
              data-option={i % count}
              class="flex snap-center items-center justify-center px-2"
              style={lengths({
                height: ROW,
              })}>
              <span class="text-display-large text-outline [scale:var(--wheel-scale,0.78947)] data-active:font-bold data-active:text-on-surface group-focus-visible:data-active:text-primary motion-reduce:[scale:0.78947] motion-reduce:data-active:[scale:1]">
                {format(values[i % count])}
              </span>
            </div>
          ),
        )}
      </div>
    ))();
    syncRows(() => {
      const root = field.value;
      if (!root || !list.value || scrolling) return;
      if (root.scrollTop !== center * ROW) root.scrollTop = center * ROW;
      paintRows(list.value, center, position.value ?? center);
      position.value = center;
    }, [scrolling, center, rows]);
    clearIdleTimer(() => () => window.clearTimeout(idle.value), []);
    const settle = () => {
      window.clearTimeout(idle.value);
      setScrolling(false);
    };
    const select = (option: number) => {
      settle();
      const next = values[wheelIndex(option, count, loop)];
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
        class={cn(
          "group snap-y snap-mandatory rounded-large bg-surface-container-lowest text-center tabular-nums outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary [&::-webkit-scrollbar]:hidden",
          disabled
            ? "overflow-hidden opacity-38"
            : "cursor-pointer overflow-y-auto overscroll-contain",
          className,
        )}
        onKeydown={(event) => {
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
          (event.currentTarget as HTMLElement).focus({
            preventScroll: true,
          });
          select(Number(option.dataset.option));
        }}
        onScrollend={settle}
        onScroll={(event) => {
          const root = event.currentTarget as HTMLElement;
          if (disabled || !list.value) return;
          // Older engines lack scrollend. Restart the fallback on *every*
          // scroll event, including movement inside the same row.
          if (!("onscrollend" in root)) {
            window.clearTimeout(idle.value);
            idle.value = window.setTimeout(settle, IDLE_MS);
          }
          const before = position.value ?? center;
          const {
            position: next,
            recenter,
            changedIndex,
          } = wheelMotion(root.scrollTop, before, count, offset);
          if (recenter) root.scrollTop = next * ROW;
          if (next === before) return;
          paintRows(list.value, next, before);
          position.value = next;
          if (!scrolling) setScrolling(true);
          if (changedIndex === null) return;
          // Commit immediately so OK always sees the last visible selection.
          const nextValue = values[changedIndex];
          if (nextValue !== value) onChange(nextValue);
        }}
        ref={field}
        role="spinbutton"
        tabindex={disabled ? -1 : 0}>
        <div
          aria-hidden="true"
          style={lengths({
            height: `calc(50% - ${ROW / 2}px)`,
          })}
        />
        {rows}
        <div
          aria-hidden="true"
          style={lengths({
            height: `calc(50% - ${ROW / 2}px)`,
          })}
        />
      </div>
    );
  };
});
export const FieldInput = defineControl<
  FieldProps<number | string> & {
    digits?: number;
    error: string;
    onCommit: () => void;
    onInvalidChange?: (invalid: boolean) => void;
  }
>("FieldInput", () => {
  const errorId = useId();
  const input = shallowRef<HTMLInputElement | null>(null);
  const readDraft = useDraft<string | null>();
  const completion = shallowRef<number | null>(null);
  const syncSelection = useAfterPatch();
  return ({
    class: className,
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
  }) => {
    const [draft, setDraft] = readDraft(null);
    const numeric = typeof value === "number";
    const find = (text: string) => matchField(values, text, digits);
    const invalid = draft !== null && find(draft) === undefined;
    syncSelection(() => {
      if (completion.value !== null && draft !== null) {
        input.value?.setSelectionRange(completion.value, draft.length);
        completion.value = null;
      }
    }, [draft]);
    return (
      <div class="relative">
        <input
          aria-describedby={invalid ? errorId : undefined}
          aria-invalid={invalid || undefined}
          aria-label={label}
          autocomplete="off"
          class={cn(
            "block w-0 rounded-large bg-surface-container-lowest text-center text-display-large font-bold tabular-nums outline-none focus:-outline-offset-2 focus:outline-2 focus:outline-solid disabled:opacity-38",
            invalid
              ? "text-error outline-2 -outline-offset-2 outline-error"
              : "text-on-surface focus:text-primary focus:outline-primary",
            className,
          )}
          disabled={disabled}
          inputmode={digits ? "numeric" : numeric ? "decimal" : "text"}
          maxlength={digits}
          onBlur={() => {
            if (!invalid) setDraft(null);
          }}
          onInput={(event) => {
            const typed = (event.target as HTMLInputElement).value;
            const text = completeField(values, typed);
            if (text.length > typed.length) completion.value = typed.length;
            setDraft(text);
            const next = find(text);
            onInvalidChange?.(next === undefined);
            if (next !== undefined && next !== value) onChange(next);
          }}
          onFocus={(event) =>
            (event.currentTarget as HTMLInputElement).select()
          }
          onKeydown={(event) => {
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
            class="block text-body-small text-error"
            id={errorId}
            role="alert">
            {error}
          </span>
        )}
      </div>
    );
  };
});
