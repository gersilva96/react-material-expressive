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
  COMBOBOX_LABELS,
  ComboboxListbox,
  ComboboxTrailing,
  useCombobox,
  type ComboboxBaseProps,
  type ComboboxLabels,
  type ComboboxOption,
} from "./_comboboxShared";
export type {ComboboxLabels, ComboboxOption};
export type ComboboxFilledProps = ComboboxBaseProps;

/** Shared Expressive field. Only the surface differs between variants. */
export const ComboboxControl = defineControl<
  ComboboxFilledProps & {
    outlined: boolean;
  }
>("ComboboxControl", () => {
  const autoId = useId();
  const readCombobox = useCombobox();
  return ({
    outlined,
    class: className,
    clearable = true,
    defaultValue,
    disabled,
    error,
    errorText,
    id,
    inputClassName,
    label,
    labels,
    leftElement,
    listboxClassName,
    loading,
    name,
    onChange,
    onInputChange,
    options,
    placeholder,
    supportingText,
    value: valueProp,
    ...inputProps
  }) => {
    const l = {
      ...COMBOBOX_LABELS,
      ...labels,
    };
    const inputId = id ?? `${autoId}-input`;
    const {
      clear,
      commit,
      exiting,
      focused,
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
    } = readCombobox({
      defaultValue,
      disabled,
      loading,
      onChange,
      onInputChange,
      options,
      value: valueProp,
    });
    const active = focused || isOpen;
    const floating = active || query.length > 0;
    const showClear = clearable && query.length > 0 && !disabled;
    const hasOptions = !loading && options.length > 0;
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
            <input
              {...inputProps}
              aria-activedescendant={
                isOpen && mounted && highlighted >= 0
                  ? `${autoId}-opt-${highlighted}`
                  : undefined
              }
              aria-autocomplete={onInputChange ? "list" : "none"}
              aria-controls={
                mounted && hasOptions ? `${autoId}-listbox` : undefined
              }
              aria-describedby={describedById}
              aria-expanded={isOpen}
              aria-invalid={error || undefined}
              autocomplete="off"
              class={cn(
                "h-14 w-full bg-transparent text-body-large text-on-surface outline-none disabled:cursor-not-allowed disabled:text-on-surface/38",
                label ? "pt-5 pb-1" : "",
                leftElement ? "pl-14" : "pl-4",
                showClear ? "pr-20" : "pr-14",
                inputClassName,
              )}
              disabled={disabled}
              id={inputId}
              onBlur={() => setFocused(false)}
              onInput={(event) =>
                onType((event.target as HTMLInputElement).value)
              }
              onClick={() => {
                if (!disabled) setIsOpen(true);
              }}
              onFocus={() => setFocused(true)}
              onKeydown={handleKeyDown}
              // Hide the placeholder behind the resting label until the field
              // floats (focus/value), matching the text field — otherwise the
              // label and placeholder overlap while at rest.
              placeholder={floating || !label ? placeholder : undefined}
              ref={input}
              role="combobox"
              type="text"
              value={query}
            />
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
                htmlFor={inputId}
                restingClassName={cn(
                  "top-1/2 -translate-y-1/2 text-body-large",
                  leftElement ? "left-14" : "left-4",
                )}>
                {label}
              </FloatingLabel>
            ) : null}
            <ComboboxTrailing
              clearLabel={l.clear}
              disabled={disabled}
              error={error}
              isOpen={isOpen}
              onClear={clear}
              showClear={showClear}
            />
          </div>
          {mounted ? (
            <ComboboxListbox
              anchorRef={wrapper}
              baseId={autoId}
              emptyText={l.empty}
              exiting={exiting}
              highlighted={highlighted}
              listboxClassName={listboxClassName}
              loading={loading}
              loadingText={l.loading}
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
export const ComboboxFilled = defineControl<ComboboxFilledProps>(
  "ComboboxFilled",
  () => {
    return (props) => {
      return <ComboboxControl {...props} outlined={false} />;
    };
  },
  "value",
);
