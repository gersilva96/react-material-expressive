import {shallowRef, type ShallowRef, type VNodeChild} from "vue";
import {
  defineControl,
  type ElementProps,
  overlay,
  useAfterPatch,
  useDraft,
  useControlled,
  lengths,
} from "../../composables/control";
// Internal helpers shared by ComboboxFilled/ComboboxOutlined. Not exported
// from the public barrel.

import {cn} from "../../utils/helpers";
import {useOptionHighlight} from "../_useOptionHighlight";
import {usePopoverPosition} from "../_usePopoverPosition";
import {useDismissable} from "../_useDismissable";
import {useOutsideClose} from "../_useOutsideClose";
import {SelectCaret} from "../select/_selectShared";
export interface ComboboxOption {
  disabled?: boolean;
  /** Display text; becomes the input's text when selected. Defaults to value. */
  label?: string;
  value: string;
}
export interface ComboboxLabels {
  /** aria-label for the clear button. Default "Clear". */
  clear?: string;
  /** Status row shown when there are no options. Default "No results". */
  empty?: string;
  /** Status row shown while options load. Default "Loading…". */
  loading?: string;
}
export const COMBOBOX_LABELS: Required<ComboboxLabels> = {
  clear: "Clear",
  empty: "No results",
  loading: "Loading…",
};
export interface ComboboxBaseProps extends Omit<
  ElementProps<"input">,
  "defaultValue" | "onChange" | "size" | "value"
> {
  /** Class for the wrapper. */
  class?: string;
  /** Show a trailing clear button when the input has text (default true). */
  clearable?: boolean;
  /** Uncontrolled initial selected value. */
  defaultValue?: string;
  disabled?: boolean;
  error?: boolean;
  errorText?: VNodeChild;
  id?: string;
  inputClassName?: string;
  /** Floating label. */
  label?: string;
  /** Accessible names for the chrome. */
  labels?: ComboboxLabels;
  /** Leading icon (24px box; the field pads 48 on that side). */
  leftElement?: VNodeChild;
  /** Class for the portaled listbox surface. */
  listboxClassName?: string;
  /** Consumer signals an in-flight async fetch (shows a status row). */
  loading?: boolean;
  /** Posts the selected value in native forms via a hidden input. */
  name?: string;
  /** Fires with the selected option value, or "" when cleared. */
  onChange?: (value: string) => void;
  /** Fires when the consumer should re-query (debounce on your side). */
  onInputChange?: (query: string) => void;
  /** Already-filtered options. The library does NOT fetch or filter. */
  options: ComboboxOption[];
  supportingText?: VNodeChild;
  /** Controlled selected value. */
  value?: string;
}

/**
 * Combobox behavior shared by both variants: a controlled selected value plus
 * a separate input-text (query) state. Typing opens the popover and notifies
 * the consumer via `onInputChange` (the consumer owns fetching/filtering);
 * picking an option commits the value and sets the input text to its label;
 * blur/Escape/Tab without a pick reverts the text to the selected label.
 */
export function useCombobox() {
  const readValue = useControlled<string>();
  const readQuery = useDraft<string>();
  const readIsOpen = useDraft<boolean>();
  const readFocused = useDraft<boolean>();
  const readOptionHighlight = useOptionHighlight();
  const wrapper = shallowRef<HTMLDivElement | null>(null);
  const input = shallowRef<HTMLInputElement | null>(null);
  const readDismissable = useDismissable();
  const syncQuery = useAfterPatch();
  const readOutsideClose = useOutsideClose();
  return ({
    defaultValue,
    disabled,
    loading,
    onChange,
    onInputChange,
    options,
    value: valueProp,
  }: Pick<
    ComboboxBaseProps,
    | "defaultValue"
    | "disabled"
    | "loading"
    | "onChange"
    | "onInputChange"
    | "options"
    | "value"
  >) => {
    const [value, setValue] = readValue(valueProp, defaultValue ?? "");
    const labelFor = (next: string) =>
      options.find((option) => option.value === next)?.label ?? next;
    const [query, setQuery] = readQuery(() => (value ? labelFor(value) : ""));
    const [isOpen, setIsOpen] = readIsOpen(false);
    const [focused, setFocused] = readFocused(false);
    const {highlighted, setHighlighted, highlightInitial, move, moveToEdge} =
      readOptionHighlight(loading ? [] : options);
    const {exiting, mounted} = readDismissable(isOpen, 150);

    // While closed, the input text mirrors the selected option's label, so an
    // external (controlled) value change shows the right text. Open state is
    // owned by typing — don't fight the user's input.
    // labelFor closes over options; we deliberately only resync on value/open
    // changes (not on every options update while the user is typing).
    syncQuery(() => {
      if (!isOpen) setQuery(value ? labelFor(value) : "");
    }, [isOpen, value]);
    const open = () => {
      if (disabled) return;
      highlightInitial(value);
      setIsOpen(true);
    };
    const closeAndRevert = () => {
      setIsOpen(false);
      setHighlighted(-1);
      setQuery(value ? labelFor(value) : "");
    };
    readOutsideClose(wrapper, closeAndRevert, isOpen);
    const onType = (next: string) => {
      setQuery(next);
      setIsOpen(true);
      setHighlighted(-1);
      onInputChange?.(next);
    };
    const commit = (next: string) => {
      setValue(next);
      onChange?.(next);
      setQuery(labelFor(next));
      setIsOpen(false);
      setHighlighted(-1);
    };
    const clear = () => {
      setValue("");
      onChange?.("");
      setQuery(!isOpen && valueProp !== undefined ? labelFor(valueProp) : "");
      setHighlighted(-1);
      onInputChange?.("");
      input.value?.focus();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (disabled) return;
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          if (isOpen) move(1);
          else open();
          break;
        case "ArrowUp":
          event.preventDefault();
          if (isOpen) move(-1);
          else open();
          break;
        case "Home":
          if (isOpen) {
            event.preventDefault();
            moveToEdge("first");
          }
          break;
        case "End":
          if (isOpen) {
            event.preventDefault();
            moveToEdge("last");
          }
          break;
        case "Enter":
          if (isOpen) {
            // Never submit the previous selection while results are changing.
            event.preventDefault();
            const option = options[highlighted];
            if (option && !option.disabled) commit(option.value);
          }
          break;
        case "Escape":
          if (isOpen) {
            event.preventDefault();
            closeAndRevert();
          }
          break;
        case "Tab":
          if (isOpen) closeAndRevert();
          break;
        default:
          break;
      }
    };
    return {
      clear,
      commit,
      exiting,
      focused: focused && !disabled,
      handleKeyDown,
      highlighted,
      input,
      isOpen,
      mounted,
      onType,
      query,
      setFocused,
      setHighlighted,
      setIsOpen,
      value,
      wrapper,
    };
  };
}
const CloseGlyph = defineControl<Record<never, never>>("CloseGlyph", () => {
  return () => {
    return (
      <svg
        aria-hidden="true"
        fill="currentColor"
        height={18}
        viewBox="0 0 24 24"
        width={18}>
        <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
      </svg>
    );
  };
});
export interface ComboboxTrailingProps {
  clearLabel: string;
  disabled?: boolean;
  error?: boolean;
  isOpen: boolean;
  onClear: () => void;
  showClear: boolean;
}

/** Trailing chrome: an optional clear button and the open/close caret. */
export const ComboboxTrailing = defineControl<ComboboxTrailingProps>(
  "ComboboxTrailing",
  () => {
    return ({clearLabel, disabled, error, isOpen, onClear, showClear}) => {
      return (
        <div class="pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
          {showClear ? (
            <button
              aria-label={clearLabel}
              class="state-layer pointer-events-auto flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-on-surface-variant"
              // Keep input focus on press; the click still fires and clears.
              onMousedown={(event) => event.preventDefault()}
              onClick={onClear}
              type="button">
              <CloseGlyph />
            </button>
          ) : null}
          <span
            class={cn(
              "flex h-6 w-6 items-center justify-center text-on-surface-variant",
              error && "text-error",
              disabled && "text-on-surface/38",
            )}>
            <SelectCaret open={isOpen} />
          </span>
        </div>
      );
    };
  },
);
export interface ComboboxListboxProps {
  anchorRef: ShallowRef<HTMLElement | null>;
  baseId: string;
  emptyText: string;
  exiting: boolean;
  highlighted: number;
  listboxClassName?: string;
  loading?: boolean;
  loadingText: string;
  onHighlight: (index: number) => void;
  onSelect: (value: string) => void;
  options: ComboboxOption[];
  value: string;
}

/**
 * The combobox listbox: the M3E vertical-menu surface (corner-large 16,
 * surface-container-low, elevation 3) matching the input width, portaled to
 * `document.body` with fixed positioning so it escapes `overflow` ancestors
 * and flips up when there is no room below. Empty/loading render a status row
 * instead of an (invalid) empty listbox.
 */
export const ComboboxListbox = defineControl<ComboboxListboxProps>(
  "ComboboxListbox",
  () => {
    const floating = shallowRef<HTMLDivElement | null>(null);
    const readPopoverPosition = usePopoverPosition();
    const revealHighlight = useAfterPatch();
    return ({
      anchorRef,
      baseId,
      emptyText,
      exiting,
      highlighted,
      listboxClassName,
      loading,
      loadingText,
      onHighlight,
      onSelect,
      options,
      value,
    }) => {
      const pos = readPopoverPosition(anchorRef, floating, true, {
        gap: 4,
        matchWidth: true,
        placement: "bottom-start",
      });
      revealHighlight(() => {
        if (highlighted < 0) return;
        // Optional call: jsdom doesn't implement scrollIntoView.
        document
          .getElementById(`${baseId}-opt-${highlighted}`)
          ?.scrollIntoView?.({
            block: "nearest",
          });
      }, [baseId, highlighted]);
      if (typeof document === "undefined") return null;
      const anim = exiting ? "animate-menu-out" : "animate-menu-in";
      const surface =
        "max-h-[280px] w-full overflow-hidden overflow-y-auto rounded-large bg-surface-container-low py-0.5 shadow-mm-3 [--menu-clip-bleed:-24px]";
      return overlay(
        <div
          class="fixed z-[var(--md-sys-z-menu)]"
          ref={floating}
          style={lengths({
            left: pos.left,
            top: pos.top,
            width: pos.width,
          })}>
          {loading || options.length === 0 ? (
            // An empty listbox is an a11y violation — show a status row instead.
            <div
              aria-live="polite"
              class={cn(
                surface,
                anim,
                "px-4 py-3 text-body-medium text-on-surface-variant",
                listboxClassName,
              )}
              role="status">
              {loading ? loadingText : emptyText}
            </div>
          ) : (
            <ul
              class={cn("flex flex-col", surface, anim, listboxClassName)}
              id={`${baseId}-listbox`}
              role="listbox">
              {options.map((option, index) => {
                const isSelected = option.value === value;
                return (
                  <li
                    aria-disabled={option.disabled || undefined}
                    aria-selected={isSelected}
                    class={cn(
                      "mx-1 my-0.5 flex h-11 shrink-0 cursor-pointer items-center rounded-extra-small px-3 text-label-large first:rounded-t-medium last:rounded-b-medium",
                      isSelected
                        ? "rounded-medium bg-tertiary-container text-on-tertiary-container"
                        : "text-on-surface",
                      highlighted === index && !isSelected && "bg-on-surface/8",
                      option.disabled &&
                        "cursor-not-allowed text-on-surface/38",
                    )}
                    id={`${baseId}-opt-${index}`}
                    key={option.value}
                    onClick={() => {
                      if (!option.disabled) onSelect(option.value);
                    }}
                    onMousedown={(event) => event.preventDefault()}
                    onMouseenter={() => {
                      if (!option.disabled) onHighlight(index);
                    }}
                    role="option">
                    <span class="truncate">{option.label ?? option.value}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>,
        document.body,
      );
    };
  },
);
