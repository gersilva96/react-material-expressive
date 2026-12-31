import {shallowRef} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  useControlled,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {FieldInput, ModeToggle, Wheel} from "./_Field";
export interface ScrollFieldLabels {
  label?: string;
  error?: string;
  switchToInput?: string;
  switchToScroll?: string;
}
const SCROLL_FIELD_LABELS: Required<ScrollFieldLabels> = {
  label: "Value",
  error: "Choose a listed value",
  switchToInput: "Switch to keyboard input",
  switchToScroll: "Switch to scroll",
};
export interface ScrollFieldProps<T extends number | string = number | string> {
  /** Width or height classes apply to the value field. */
  class?: string;
  defaultValue?: T;
  disabled?: boolean;
  /** Start in direct-entry mode. */
  input?: boolean;
  labels?: ScrollFieldLabels;
  loop?: boolean;
  onChange?: (value: T) => void;
  size?: "small" | "medium" | "large";
  value?: T;
  /** Unique entries in display order. Use either numbers or strings. */
  values: readonly T[];
}
const widths = {
  small: "min-w-[100px]",
  // Token minimum is 120, while the usage guidance recommends 144.
  medium: "w-[144px] min-w-[120px]",
  large: "min-w-[186px]",
};
export const ScrollField = defineControl<ScrollFieldProps<number | string>>(
  "ScrollField",
  () => {
    const readSelected = useControlled<number | string>();
    const readEditing = useDraft<boolean>();
    const root = shallowRef<HTMLDivElement | null>(null);
    const focusAfterToggle = shallowRef(false);
    const syncAfterRender = useAfterPatch();
    return ({
      class: className,
      defaultValue,
      disabled,
      input = false,
      labels,
      loop,
      onChange,
      size = "small",
      value,
      values,
    }) => {
      const l = {
        ...SCROLL_FIELD_LABELS,
        ...labels,
      };
      const [selected, setSelected] = readSelected(
        value,
        defaultValue ?? values[0],
      );
      const [editing, setEditing] = readEditing(input);
      const toggle = () => {
        focusAfterToggle.value = true;
        setEditing(!editing);
      };
      syncAfterRender(() => {
        if (!focusAfterToggle.value) return;
        root.value
          ?.querySelector<HTMLElement>('input,[role="spinbutton"]')
          ?.focus();
        focusAfterToggle.value = false;
      }, [editing]);
      if (!values.length) return null;
      const field = {
        class: cn("h-[200px] min-h-[120px]", widths[size], className),
        disabled,
        format: String,
        label: l.label,
        onChange: (next: number | string) => {
          setSelected(next);
          onChange?.(next);
        },
        value: values.includes(selected) ? selected : values[0],
        values,
      };
      return (
        <div class="inline-flex items-center gap-2" ref={root}>
          {editing ? (
            <FieldInput {...field} error={l.error} onCommit={toggle} />
          ) : (
            <Wheel {...field} loop={loop} onEdit={toggle} />
          )}
          <ModeToggle
            disabled={disabled}
            input={editing}
            labels={l}
            onToggle={toggle}
          />
        </div>
      );
    };
  },
  "value",
);
