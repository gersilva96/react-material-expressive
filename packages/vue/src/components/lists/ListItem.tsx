import {type VNodeChild, useId} from "vue";
import {
  defineControl,
  type MouseEventHandler,
  useDraft,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {ListContext} from "./_context";
export interface ListItemProps {
  /** Secondary controls, siblings of the primary action. Action lists only. */
  actions?: VNodeChild;
  body?: VNodeChild;
  children?: VNodeChild;
  class?: string;
  /** Expandable panel. May contain its own List. */
  details?: VNodeChild;
  disabled?: boolean;
  headline?: VNodeChild;
  href?: string;
  /** Overline. */
  label?: VNodeChild;
  leftElement?: VNodeChild;
  onClick?: MouseEventHandler;
  rightElement?: VNodeChild;
  /** Controlled option state in a selection list or current navigation link. */
  selected?: boolean;
  target?: string;
}
const ListItem = defineControl<ListItemProps>("ListItem", () => {
  useRipple();
  const context = ListContext.read();
  const readExpanded = useDraft<boolean>();
  const panelId = useId();
  return ({
    actions,
    body,
    children,
    class: className,
    details,
    disabled,
    headline,
    href,
    label,
    leftElement,
    onClick,
    rightElement,
    selected = false,
    target,
  }) => {
    const {variant, selection} = context.value;
    const [expanded, setExpanded] = readExpanded(false);
    const expandable = !selection && !href && details != null;
    const interactive = Boolean(selection || href || onClick || expandable);
    const lines =
      Number(Boolean(label)) +
      Number(Boolean(headline || children)) +
      Number(Boolean(body));
    const subColor = disabled
      ? "text-on-surface/38"
      : selected
        ? "text-on-secondary-container"
        : "text-on-surface-variant";
    const container = cn(
      "flex w-full flex-col transition-[border-radius] duration-200 ease-emphasized motion-reduce:transition-none",
      variant === "segmented" && "bg-surface",
      selected || expanded
        ? "rounded-large"
        : "rounded-extra-small first:rounded-t-large last:rounded-b-large",
      interactive &&
        !disabled &&
        !selected &&
        !expanded &&
        "hover:rounded-medium focus-within:rounded-large active:rounded-large",
      selected
        ? disabled
          ? "bg-on-surface/38"
          : "bg-secondary-container text-on-secondary-container"
        : "text-on-surface",
      disabled && "cursor-not-allowed text-on-surface/38",
      className,
    );
    const row = cn(
      "flex w-full min-w-0 flex-1 gap-3 rounded-[inherit] px-4 text-start",
      lines >= 3
        ? "min-h-[88px] items-start py-3"
        : cn(lines === 2 ? "min-h-[72px]" : "min-h-14", "items-center py-2.5"),
      interactive && !selection && !disabled && "state-layer cursor-pointer",
    );
    const content = (
      <>
        {leftElement != null && (
          <span
            class={cn(
              "flex min-h-5 min-w-5 shrink-0 items-center justify-center leading-none",
              subColor,
            )}>
            {leftElement}
          </span>
        )}
        <span class="flex min-w-0 flex-1 flex-col">
          {label != null && (
            <span class={cn("text-label-small", subColor)}>{label}</span>
          )}
          {headline != null && (
            <span class="truncate text-body-large">{headline}</span>
          )}
          {body != null && (
            <span class={cn("text-body-medium", subColor)}>{body}</span>
          )}
          {children}
        </span>
        {rightElement != null && (
          <span
            class={cn(
              "flex min-h-5 min-w-5 shrink-0 items-center justify-center text-label-small",
              subColor,
            )}>
            {rightElement}
          </span>
        )}
        {selection && selected && (
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2">
            <path d="m4 12 5 5 11-11" />
          </svg>
        )}
        {expandable && (
          <span
            aria-hidden="true"
            class={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full",
              expanded ? "bg-surface-container" : "bg-surface",
            )}>
            <svg
              class={cn(
                "motion-safe:transition-transform",
                expanded && "rotate-180",
              )}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        )}
      </>
    );
    if (selection) {
      return (
        <li
          role="option"
          aria-disabled={disabled}
          aria-selected={selected}
          onClick={disabled ? undefined : onClick}
          class={cn(
            container,
            interactive && !disabled && "state-layer cursor-pointer",
          )}
          tabindex={-1}>
          <span class={row}>{content}</span>
        </li>
      );
    }
    return (
      <li class={container}>
        <div class="flex w-full items-stretch rounded-[inherit]">
          {href && !disabled ? (
            <a
              class={row}
              href={href}
              aria-current={selected ? "page" : undefined}
              onClick={onClick}
              target={target}>
              {content}
            </a>
          ) : interactive ? (
            <button
              class={row}
              disabled={disabled}
              aria-controls={expandable ? panelId : undefined}
              aria-expanded={expandable ? expanded : undefined}
              onClick={(event) => {
                onClick?.(event);
                if (expandable && !event.defaultPrevented)
                  setExpanded(!expanded);
              }}
              type="button">
              {content}
            </button>
          ) : (
            <div class={row}>{content}</div>
          )}
          {actions != null && (
            <div class="flex shrink-0 items-center gap-1 pe-2" inert={disabled}>
              {actions}
            </div>
          )}
        </div>
        {expandable && (
          <div data-details="" id={panelId} hidden={!expanded}>
            {details}
          </div>
        )}
      </li>
    );
  };
});
export {ListItem};
