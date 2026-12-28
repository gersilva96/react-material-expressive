import {MouseEventHandler, ReactNode, useContext, useId, useState} from "react";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {ListContext} from "./_context";

export interface ListItemProps {
  /** Secondary controls, siblings of the primary action. Action lists only. */
  actions?: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Expandable panel. May contain its own List. */
  details?: ReactNode;
  disabled?: boolean;
  headline?: ReactNode;
  href?: string;
  /** Overline. */
  label?: ReactNode;
  leftElement?: ReactNode;
  onClick?: MouseEventHandler<HTMLElement>;
  rightElement?: ReactNode;
  /** Controlled option state in a selection list or current navigation link. */
  selected?: boolean;
  target?: string;
}

function ListItem({
  actions,
  body,
  children,
  className,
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
}: ListItemProps) {
  useRipple();
  const {variant, selection} = useContext(ListContext);
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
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
          className={cn(
            "flex min-h-5 min-w-5 shrink-0 items-center justify-center leading-none",
            subColor,
          )}>
          {leftElement}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        {label != null && (
          <span className={cn("text-label-small", subColor)}>{label}</span>
        )}
        {headline != null && (
          <span className="truncate text-body-large">{headline}</span>
        )}
        {body != null && (
          <span className={cn("text-body-medium", subColor)}>{body}</span>
        )}
        {children}
      </span>
      {rightElement != null && (
        <span
          className={cn(
            "flex min-h-5 min-w-5 shrink-0 items-center justify-center text-label-small",
            subColor,
          )}>
          {rightElement}
        </span>
      )}
      {selection && selected && (
        <svg
          aria-hidden
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <path d="m4 12 5 5 11-11" />
        </svg>
      )}
      {expandable && (
        <span
          aria-hidden
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full",
            expanded ? "bg-surface-container" : "bg-surface",
          )}>
          <svg
            className={cn(
              "motion-safe:transition-transform",
              expanded && "rotate-180",
            )}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2">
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
        className={cn(
          container,
          interactive && !disabled && "state-layer cursor-pointer",
        )}
        tabIndex={-1}>
        <span className={row}>{content}</span>
      </li>
    );
  }

  return (
    <li className={container}>
      <div className="flex w-full items-stretch rounded-[inherit]">
        {href && !disabled ? (
          <a
            className={row}
            href={href}
            aria-current={selected ? "page" : undefined}
            onClick={onClick}
            target={target}>
            {content}
          </a>
        ) : interactive ? (
          <button
            className={row}
            disabled={disabled}
            aria-controls={expandable ? panelId : undefined}
            aria-expanded={expandable ? expanded : undefined}
            onClick={(event) => {
              onClick?.(event);
              if (expandable && !event.defaultPrevented) setExpanded(!expanded);
            }}
            type="button">
            {content}
          </button>
        ) : (
          <div className={row}>{content}</div>
        )}
        {actions != null && (
          <div
            className="flex shrink-0 items-center gap-1 pe-2"
            inert={disabled}>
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
}

export {ListItem};
