import {ChangeEvent, ComponentProps, ReactNode, useId} from "react";
import {cn} from "../../utils/helpers";
import {
  fieldSurface,
  FieldIcon,
  FloatingLabel,
  labelColor,
  SupportingText,
  useFieldState,
} from "./_fieldShared";

export interface TextFieldFilledProps extends ComponentProps<"textarea"> {
  /** Class for the wrapper. */
  className?: string;
  error?: boolean;
  errorText?: ReactNode;
  inputClassName?: string;
  /** Floating label. */
  label?: string;
  /** Leading icon (24px box). */
  leftElement?: ReactNode;
  /** Trailing icon. */
  rightElement?: ReactNode;
  prefixText?: string;
  suffixText?: string;
  supportingText?: ReactNode;
}

/** Shared Expressive field. Only the surface differs between variants. */
export function TextFieldControl({
  outlined,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  className,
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
  rows = 4,
  supportingText,
  value,
  ...textareaProps
}: TextFieldFilledProps & {outlined: boolean}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const {focused, hasValue, setFocused, setInternalHasValue} = useFieldState(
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
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          fieldSurface(outlined, focused, error, disabled),
          "min-h-14",
        )}>
        {leftElement ? (
          <FieldIcon className="top-4 left-4 z-10">{leftElement}</FieldIcon>
        ) : null}
        <div
          onClick={(event) =>
            event.currentTarget
              .querySelector<HTMLElement>("input,textarea")
              ?.focus()
          }
          className={cn(
            "flex w-full min-w-0 gap-1 text-body-large text-on-surface",
            disabled && "text-on-surface/38",
            leftElement ? "pl-14" : "pl-4",
            rightElement ? "pr-14" : "pr-4",
            label ? "pt-6 pb-2" : "py-4",
          )}>
          {(floating || !label) && prefixText && <span>{prefixText}</span>}
          <textarea
            aria-describedby={describedBy}
            aria-invalid={ariaInvalid ?? (error || undefined)}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-body-large text-on-surface outline-none placeholder:text-on-surface-variant disabled:cursor-not-allowed disabled:text-on-surface/38",
              inputClassName,
            )}
            defaultValue={defaultValue}
            disabled={disabled}
            id={inputId}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
              setInternalHasValue(event.target.value.length > 0);
              onChange?.(event);
            }}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            placeholder={floating || !label ? placeholder : undefined}
            rows={rows}
            value={value}
            {...textareaProps}
          />
          {(floating || !label) && suffixText && <span>{suffixText}</span>}
        </div>
        {!disabled ? (
          <span
            aria-hidden
            className="ease-md-linear pointer-events-none absolute inset-0 bg-on-surface opacity-0 transition-opacity duration-[15ms] group-hover:opacity-8"
          />
        ) : null}
        {label ? (
          <FloatingLabel
            className={labelColor({disabled, error})}
            floating={floating}
            floatingClassName={cn(
              "top-2 text-label-small",
              leftElement ? "left-14" : "left-4",
            )}
            htmlFor={inputId}
            restingClassName={cn(
              "top-4 text-body-large",
              leftElement ? "left-14" : "left-4",
            )}>
            {label}
          </FloatingLabel>
        ) : null}
        {rightElement ? (
          <FieldIcon
            className={cn("top-4 right-4 z-10", error && "text-error")}>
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
}

export function TextFieldFilled(props: TextFieldFilledProps) {
  return <TextFieldControl {...props} outlined={false} />;
}
