import {shallowRef, type VNodeChild, useId} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {
  fieldSurface,
  FieldHover,
  FieldIcon,
  FloatingLabel,
  labelColor,
  SupportingText,
  useFieldState,
} from "./_fieldShared";
export interface InputFilledProps extends Omit<ElementProps<"input">, "size"> {
  /** Class for the wrapper. */
  class?: string;
  error?: boolean;
  errorText?: VNodeChild;
  inputClassName?: string;
  /** Floating label. */
  label?: string;
  /** Leading icon (24px box; input pads 56 on that side). */
  leftElement?: VNodeChild;
  /** Trailing icon. */
  rightElement?: VNodeChild;
  prefixText?: string;
  suffixText?: string;
  supportingText?: VNodeChild;
}

/** Shared Expressive field. Only the surface differs between variants. */
export const InputControl = defineControl<
  InputFilledProps & {
    outlined: boolean;
  }
>("InputControl", () => {
  const autoId = useId();
  const draft = shallowRef<string | number>();
  const readFieldState = useFieldState();
  return ({
    outlined,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    class: className,
    defaultValue,
    disabled,
    error,
    errorText,
    id,
    inputClassName,
    label,
    leftElement,
    onBlur,
    onChange,
    onFocus,
    placeholder,
    prefixText,
    suffixText,
    rightElement,
    supportingText,
    value,
    ...inputProps
  }) => {
    draft.value ??= defaultValue;
    const inputId = id ?? autoId;
    const {focused, hasValue, setFocused, setInternalHasValue} = readFieldState(
      value,
      defaultValue,
      disabled,
    );
    const floating = focused || hasValue;
    const hasSupport = !!((error && errorText) || supportingText);
    const descId = `${inputId}-desc`;
    const describedBy =
      [ariaDescribedBy, hasSupport ? descId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <div class={cn("w-full", className)}>
        <div
          class={cn(fieldSurface(outlined, focused, error, disabled), "h-14")}>
          {leftElement ? (
            <FieldIcon class="top-1/2 left-4 -translate-y-1/2">
              {leftElement}
            </FieldIcon>
          ) : null}
          <div
            onClick={(event) =>
              (event.currentTarget as HTMLElement)
                .querySelector<HTMLElement>("input,textarea")
                ?.focus()
            }
            class={cn(
              "flex w-full min-w-0 gap-1 text-body-large text-on-surface",
              disabled && "text-on-surface/38",
              leftElement ? "pl-14" : "pl-4",
              rightElement ? "pr-14" : "pr-4",
              "items-center",
              label && "pt-6 pb-2",
            )}>
            {(floating || !label) && prefixText && <span>{prefixText}</span>}
            <input
              aria-describedby={describedBy}
              aria-invalid={ariaInvalid ?? (error || undefined)}
              class={cn(
                "min-w-0 flex-1 bg-transparent text-body-large text-on-surface outline-none placeholder:text-on-surface-variant disabled:cursor-not-allowed disabled:text-on-surface/38",
                inputClassName,
              )}
              disabled={disabled}
              id={inputId}
              onBlur={(event) => {
                setFocused(false);
                onBlur?.(event);
              }}
              onInput={(event: Event) => {
                draft.value = (event.target as HTMLInputElement).value;
                setInternalHasValue(
                  (event.target as HTMLInputElement).value.length > 0,
                );
                onChange?.(event);
              }}
              onFocus={(event) => {
                setFocused(true);
                onFocus?.(event);
              }}
              placeholder={floating || !label ? placeholder : undefined}
              value={value ?? draft.value}
              {...inputProps}
            />
            {(floating || !label) && suffixText && <span>{suffixText}</span>}
          </div>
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
          {rightElement ? (
            <FieldIcon
              class={cn(
                "top-1/2 right-4 z-10 -translate-y-1/2",
                error && "text-error",
              )}>
              {rightElement}
            </FieldIcon>
          ) : null}
        </div>
        <SupportingText
          error={error}
          errorText={errorText}
          id={hasSupport ? descId : undefined}
          supportingText={supportingText}
        />
      </div>
    );
  };
});
export const InputFilled = defineControl<InputFilledProps>(
  "InputFilled",
  () => {
    return (props) => {
      return <InputControl {...props} outlined={false} />;
    };
  },
  "input",
);
