import {useId} from "react";
import {cn} from "../../utils/helpers";
import {
  fieldSurface,
  FieldIcon,
  FloatingLabel,
  labelColor,
  SupportingText,
} from "../text-field/_fieldShared";
import {
  SelectCaret,
  SelectMenu,
  useSelect,
  type SelectBaseProps,
  type SelectOption,
} from "./_selectShared";

export type {SelectOption};
export type SelectFilledProps = SelectBaseProps;

/** Shared Expressive field. Only the surface differs between variants. */
export function SelectControl({
  outlined,
  className,
  defaultValue,
  disabled,
  error,
  errorText,
  id,
  label,
  leftElement,
  name,
  onChange,
  options,
  supportingText,
  value: valueProp,
}: SelectFilledProps & {outlined: boolean}) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-trigger`;
  const {
    commit,
    exiting,
    focused,
    handleKeyDown,
    highlighted,
    isOpen,
    mounted,
    openMenu,
    selectedIndex,
    setFocused,
    setHighlighted,
    setIsOpen,
    value,
    wrapper,
  } = useSelect({
    defaultValue,
    disabled,
    onChange,
    options,
    value: valueProp,
  });
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const active = focused || isOpen;
  const floating = active || Boolean(selected);
  const describedById =
    (error && errorText) || supportingText ? `${autoId}-support` : undefined;

  return (
    <div className={cn("w-full", className)}>
      <div className="relative" ref={wrapper}>
        <div
          className={cn(
            fieldSurface(outlined, active, error, disabled),
            "h-14",
          )}>
          {leftElement ? (
            <FieldIcon className="top-1/2 left-4 -translate-y-1/2">
              {leftElement}
            </FieldIcon>
          ) : null}
          <button
            aria-activedescendant={
              isOpen && highlighted >= 0
                ? `${autoId}-opt-${highlighted}`
                : undefined
            }
            aria-controls={mounted ? `${autoId}-listbox` : undefined}
            aria-describedby={describedById}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-invalid={error || undefined}
            className={cn(
              "h-14 w-full cursor-pointer bg-transparent pr-14 pl-4 text-left text-body-large text-on-surface outline-none disabled:cursor-not-allowed disabled:text-on-surface/38",
              label && "pt-5 pb-1",
              leftElement && "pl-14",
            )}
            disabled={disabled}
            id={triggerId}
            onBlur={() => setFocused(false)}
            onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
            onFocus={() => setFocused(true)}
            onKeyDown={handleKeyDown}
            role="combobox"
            type="button">
            <span className="block truncate">
              {selected ? (selected.label ?? selected.value) : " "}
            </span>
          </button>
          {/* hover state layer */}
          {!disabled ? (
            <span
              aria-hidden
              className="ease-md-linear pointer-events-none absolute inset-0 bg-on-surface opacity-0 transition-opacity duration-[15ms] group-hover:opacity-8"
            />
          ) : null}
          {label ? (
            <FloatingLabel
              className={labelColor({
                disabled,
                error,
              })}
              floating={floating}
              floatingClassName={cn(
                "top-2 text-label-small",
                leftElement ? "left-14" : "left-4",
              )}
              htmlFor={triggerId}
              restingClassName={cn(
                "top-1/2 -translate-y-1/2 text-body-large",
                leftElement ? "left-14" : "left-4",
              )}>
              {label}
            </FloatingLabel>
          ) : null}
          <FieldIcon
            className={cn(
              "pointer-events-none top-1/2 right-4 -translate-y-1/2",
              error && "text-error",
              disabled && "text-on-surface/38",
            )}>
            <SelectCaret open={isOpen} />
          </FieldIcon>
        </div>
        {mounted ? (
          <SelectMenu
            baseId={autoId}
            exiting={exiting}
            highlighted={highlighted}
            onHighlight={setHighlighted}
            onSelect={commit}
            options={options}
            value={value}
          />
        ) : null}
      </div>
      {name ? <input name={name} type="hidden" value={value} /> : null}
      <SupportingText
        error={error}
        errorText={errorText}
        id={describedById}
        supportingText={supportingText}
      />
    </div>
  );
}

export function SelectFilled(props: SelectFilledProps) {
  return <SelectControl {...props} outlined={false} />;
}
