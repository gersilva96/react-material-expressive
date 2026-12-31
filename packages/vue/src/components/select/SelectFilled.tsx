import {useId} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {
  fieldSurface,
  FieldHover,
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
export const SelectControl = defineControl<
  SelectFilledProps & {
    outlined: boolean;
  }
>("SelectControl", () => {
  const autoId = useId();
  const readSelect = useSelect();
  return ({
    outlined,
    class: className,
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
  }) => {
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
    } = readSelect({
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
      <div class={cn("w-full", className)}>
        <div class="relative" ref={wrapper}>
          <div
            class={cn(fieldSurface(outlined, active, error, disabled), "h-14")}>
            {leftElement ? (
              <FieldIcon class="top-1/2 left-4 -translate-y-1/2">
                {leftElement}
              </FieldIcon>
            ) : null}
            <button
              aria-activedescendant={
                isOpen && mounted && highlighted >= 0
                  ? `${autoId}-opt-${highlighted}`
                  : undefined
              }
              aria-controls={mounted ? `${autoId}-listbox` : undefined}
              aria-describedby={describedById}
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              aria-invalid={error || undefined}
              class={cn(
                "h-14 w-full cursor-pointer bg-transparent pr-14 pl-4 text-left text-body-large text-on-surface outline-none disabled:cursor-not-allowed disabled:text-on-surface/38",
                label && "pt-5 pb-1",
                !!leftElement && "pl-14",
              )}
              disabled={disabled}
              id={triggerId}
              onBlur={() => setFocused(false)}
              onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
              onFocus={() => setFocused(true)}
              onKeydown={handleKeyDown}
              role="combobox"
              type="button">
              <span class="block truncate">
                {selected ? (selected.label ?? selected.value) : " "}
              </span>
            </button>
            {!disabled && <FieldHover error={error} />}
            {label ? (
              <FloatingLabel
                class={labelColor({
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
              class={cn(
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
  };
});
export const SelectFilled = defineControl<SelectFilledProps>(
  "SelectFilled",
  () => {
    return (props) => {
      return <SelectControl {...props} outlined={false} />;
    };
  },
  "value",
);
