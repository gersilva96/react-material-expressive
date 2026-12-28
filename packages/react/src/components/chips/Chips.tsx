import {
  ComponentProps,
  createContext,
  MouseEventHandler,
  ReactNode,
  useContext,
  useId,
  useRef,
} from "react";
import {Icon} from "../../elements/common/Icon";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {useRovingProps} from "../_roving";
import {CheckIcon} from "./_CheckIcon";

export type ChipsVariant = "filter" | "input";

export interface ChipsLabels {
  /** Accessible name for the filter's secondary action. */
  options?: string;
  /** Accessible name for removal. */
  remove?: string;
}

const CHIPS_LABELS: Required<ChipsLabels> = {
  options: "More options",
  remove: "Remove",
};

export interface ChipsProps extends ComponentProps<"button"> {
  /** Render a people chip with a 24dp leading avatar. */
  avatar?: boolean;
  /** Raised filter style. Input chips are always flat. */
  elevated?: boolean;
  labels?: ChipsLabels;
  leftElement?: ReactNode;
  /** Separate remove action. Input chips also support Delete and Backspace. */
  onRemove?: MouseEventHandler<HTMLButtonElement>;
  /** Separate filter action. Supply the icon in rightElement. */
  onTrailingClick?: MouseEventHandler<HTMLButtonElement>;
  rightElement?: ReactNode;
  selected?: boolean;
  text?: string;
  /** Popup state belongs to the secondary button when it opens a menu. */
  trailingProps?: Pick<
    ComponentProps<"button">,
    "aria-haspopup" | "aria-expanded" | "aria-controls"
  >;
  /** Defaults to filter. */
  variant?: ChipsVariant;
}

export interface ChipsGroupProps extends ComponentProps<"div"> {
  /** Use single for a controlled radio group, multiple for independent toggles. */
  selection?: "single" | "multiple";
}

const SingleChoice = createContext(false);

function ChipsGroup({
  className,
  selection,
  ref,
  onKeyDown,
  onBlur,
  onFocus,
  ...props
}: ChipsGroupProps) {
  const single = selection === "single";
  const roving = useRovingProps<HTMLDivElement>({
    ref,
    onKeyDown,
    onBlur,
    onFocus,
  });
  return (
    <SingleChoice.Provider value={single}>
      <div
        {...props}
        {...roving}
        className={cn("flex flex-wrap items-center gap-x-2", className)}
        role={single ? "radiogroup" : "group"}
      />
    </SingleChoice.Provider>
  );
}

function Chips({
  avatar = false,
  children,
  className,
  disabled,
  elevated = false,
  labels,
  leftElement,
  onKeyDown,
  onRemove,
  onTrailingClick,
  rightElement,
  selected = false,
  text,
  trailingProps,
  type = "button",
  variant = "filter",
  ...props
}: ChipsProps) {
  useRipple();
  const single = useContext(SingleChoice);
  const actionRef = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const l = {...CHIPS_LABELS, ...labels};
  const filter = variant === "filter";
  const raised = elevated && filter;
  const people = avatar && !filter;
  const action = onRemove ?? (filter ? onTrailingClick : undefined);
  const color = disabled
    ? "text-on-surface/38"
    : selected
      ? "text-on-secondary-container"
      : "text-on-surface-variant";

  // A 32dp visual pill with 48dp targets. Split targets extend 4dp into
  // the 8dp horizontal gutter, leaving 44dp per action inside the chip.
  return (
    <span className="relative inline-flex min-h-12 max-w-full items-center align-middle">
      <button
        {...props}
        aria-checked={single ? selected : undefined}
        aria-pressed={single ? undefined : selected}
        className={cn(
          "chips min-w-12 max-w-full border active:rounded-small",
          people || selected ? "rounded-full" : "rounded-medium",
          color,
          selected
            ? "border-transparent bg-secondary-container"
            : raised
              ? "border-transparent bg-surface-container-low"
              : "border-outline-variant bg-transparent focus-visible:border-on-surface-variant",
          raised
            ? "shadow-mm-1 hover:shadow-mm-2 active:shadow-mm-1 disabled:shadow-none"
            : "hover:shadow-mm-1 active:shadow-none disabled:shadow-none",
          people && leftElement
            ? "ps-1"
            : leftElement || (filter && selected)
              ? "ps-2"
              : filter
                ? "ps-4"
                : "ps-3",
          action
            ? "min-w-[88px] pe-8"
            : rightElement
              ? "pe-2"
              : filter
                ? "pe-4"
                : "pe-3",
          selected || raised
            ? "disabled:bg-on-surface/10 disabled:border-transparent"
            : "disabled:border-on-surface/10",
          className,
        )}
        disabled={disabled}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            onRemove &&
            !filter &&
            (event.key === "Delete" || event.key === "Backspace")
          ) {
            event.preventDefault();
            actionRef.current?.click();
          }
        }}
        role={single ? "radio" : props.role}
        type={type}>
        <span
          aria-hidden
          className={cn(
            "absolute -inset-y-[9px]",
            action ? "-start-[5px] end-[43px]" : "-inset-x-px",
          )}
        />
        {filter && !leftElement ? (
          <span
            aria-hidden
            className="segmentedGraphic -me-1 h-[18px]"
            style={{width: selected ? 22 : 0}}>
            <span className="absolute start-0 flex size-[18px] items-center justify-center">
              <CheckIcon selected={selected} />
            </span>
          </span>
        ) : leftElement ? (
          <span
            aria-hidden
            className={cn(
              "relative flex shrink-0 items-center justify-center",
              people ? "size-6 rounded-full" : "size-[18px]",
              people && disabled && "opacity-38",
            )}>
            {filter && selected && (
              <span className="absolute inset-0">
                <CheckIcon selected={selected} />
              </span>
            )}
            <span
              className={cn(
                "flex items-center justify-center transition-opacity duration-150",
                filter && selected && "opacity-0",
              )}>
              {leftElement}
            </span>
          </span>
        ) : null}
        <span className="truncate" id={labelId}>
          {children ?? text}
        </span>
        {rightElement && !action ? (
          <Icon iconRight={rightElement} size={18} />
        ) : null}
      </button>
      {action && (
        <button
          {...trailingProps}
          ref={actionRef}
          aria-label={onRemove ? l.remove : l.options}
          aria-describedby={labelId}
          className={cn(
            "group absolute -end-1 flex size-12 cursor-pointer items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-secondary disabled:cursor-not-allowed",
            color,
          )}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            const button = event.currentTarget;
            const group = button.closest("[data-roving]");
            let next: HTMLElement | undefined;
            if (group && onRemove) {
              const chips = [
                ...group.querySelectorAll<HTMLElement>(".chips:enabled"),
              ];
              const index = chips.findIndex(
                (chip) => chip.parentElement === button.parentElement,
              );
              next = chips[index + 1] ?? chips[index - 1];
            }
            action(event);
            if (next) {
              // Restore keyboard focus only if removal actually unmounted the chip.
              queueMicrotask(() => {
                if (
                  !button.isConnected &&
                  document.activeElement === document.body
                )
                  next?.focus();
              });
            }
          }}
          onKeyDown={(event) => {
            if (
              !filter &&
              onRemove &&
              (event.key === "Backspace" || event.key === "Delete")
            ) {
              event.preventDefault();
              event.currentTarget.click();
            }
          }}
          type="button">
          <span
            aria-hidden
            className="state-layer flex size-8 items-center justify-center rounded-full group-focus-visible:bg-current/10">
            {rightElement ?? (
              <svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
                <path
                  d={onRemove ? "m7 7 10 10M17 7 7 17" : "m6 9 6 6 6-6"}
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth={2}
                />
              </svg>
            )}
          </span>
        </button>
      )}
    </span>
  );
}

Chips.Group = ChipsGroup;

export {Chips};
