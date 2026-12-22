import {useRef, useState} from "react";
import {cn} from "../../utils/helpers";
import {useControlled} from "../../utils/_useControlled";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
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
  className?: string;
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

export function ScrollField<T extends number | string>({
  className,
  defaultValue,
  disabled,
  input = false,
  labels,
  loop,
  onChange,
  size = "small",
  value,
  values,
}: ScrollFieldProps<T>) {
  const l = {...SCROLL_FIELD_LABELS, ...labels};
  const [selected, setSelected] = useControlled(
    value,
    defaultValue ?? values[0],
  );
  const [editing, setEditing] = useState(input);
  const root = useRef<HTMLDivElement>(null);
  const focusAfterToggle = useRef(false);
  const toggle = () => {
    focusAfterToggle.current = true;
    setEditing(!editing);
  };
  useIsomorphicLayoutEffect(() => {
    if (!focusAfterToggle.current) return;
    root.current
      ?.querySelector<HTMLElement>('input,[role="spinbutton"]')
      ?.focus();
    focusAfterToggle.current = false;
  }, [editing]);
  if (!values.length) return null;
  const field = {
    className: cn("h-[200px] min-h-[120px]", widths[size], className),
    disabled,
    format: String,
    label: l.label,
    onChange: (next: T) => {
      setSelected(next);
      onChange?.(next);
    },
    value: values.includes(selected) ? selected : values[0],
    values,
  };
  return (
    <div className="inline-flex items-center gap-2" ref={root}>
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
}
